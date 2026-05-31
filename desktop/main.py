from serial import Serial, SerialException
from serial.tools import list_ports
from time import sleep
import sqlite3
import json
import requests
import ast
import os

# Backend URL configuration - load from environment or use localhost
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:3000")

LINE_WIDTH = 52


def print_header(title):
    print("\n+" + "-" * (LINE_WIDTH - 2) + "+")
    print(f"|  {title:<{LINE_WIDTH - 4}}|")
    print("+" + "-" * (LINE_WIDTH - 2) + "+\n")


def print_separator():
    print("-" * LINE_WIDTH)


def pause():
    input("\n  Press Enter to continue...")


def connect_to_port(cur, port_name, baudrate):
    try:
        ser = Serial(port_name, baudrate, timeout=1)
        print(f"  Connected to {port_name}")
        sleep(1)
        return ser
    except SerialException as e:
        print(f"  ERROR: Could not connect to {port_name}: {e}")
        return None


def parse_ok_response(responses, cmd_prefix):
    prefix = "OK:{},".format(cmd_prefix)
    for line in responses or []:
        if line.startswith(prefix):
            try:
                return ast.literal_eval(line[len(prefix) :])
            except (ValueError, SyntaxError):
                pass
    return None


def save_device(cur, con, name, port_name, baudrate):
    try:
        cur.execute(
            "INSERT INTO devices (name, port, baudrate) VALUES (?, ?, ?)",
            (name, port_name, baudrate),
        )
        con.commit()
        print(f"  Device '{name}' saved successfully.")
    except sqlite3.Error as e:
        print(f"  ERROR: Database error: {e}")


def send_command(ser, command, description=""):
    try:
        if not ser or not ser.is_open:
            print("  ERROR: Port is not open.")
            return None
        ser.write(command.encode() if isinstance(command, str) else command)
        print("  Waiting for device response...")
        sleep(1)

        responses = []
        while True:
            response = ser.readline().decode().strip()
            if not response:
                break
            responses.append(response)

        if responses:
            print(f"  {description}:")
            for resp in responses:
                print(f"    {resp}")
        else:
            print("  No response from device.")
        return responses
    except SerialException as e:
        print(f"  ERROR: Serial error: {e}")
        return None
    except UnicodeDecodeError as e:
        print(f"  ERROR: Decoding error: {e}")
        return None


def send_only(ser, command):
    try:
        if not ser or not ser.is_open:
            print("  ERROR: Port is not open.")
            return False
        ser.write(command.encode() if isinstance(command, str) else command)
        return True
    except SerialException as e:
        print(f"  ERROR: Serial error: {e}")
        return False


def menu_connect_settings(cur, con, baudrate):
    while True:
        print_header("Connect Settings")
        print("   1. Set baudrate")
        print("   2. List available ports")
        print("   3. Change port")
        print_separator()
        print("   0. Back")
        option = input("\n   Select option: ").strip()

        if option == "1":
            print_header(f"Set Baudrate  [current: {baudrate}]")
            print("  Enter baudrate (e.g. 9600, 115200):")
            baudrate_input = input("  > ").strip()
            if baudrate_input.isdigit():
                baudrate = int(baudrate_input)
                cur.execute(
                    "UPDATE config_data SET value = ? WHERE name = 'baudrate'",
                    (baudrate,),
                )
                con.commit()
                print(f"  Baudrate set to {baudrate}.")
            else:
                print("  Invalid baudrate. Please enter a number.")

        elif option == "2":
            print_header("Available Ports")
            ports = list_ports.comports()
            if ports:
                for port in ports:
                    print(f"    {port.device}")
            else:
                print("  No serial ports found.")

        elif option == "3":
            print_header("Change Port")
            print("  Enter port name (e.g. COM3, /dev/ttyUSB0):")
            selected_port = input("  > ").strip()
            if selected_port:
                cur.execute(
                    "UPDATE config_data SET value = ? WHERE name = 'port_name'",
                    (selected_port,),
                )
                con.commit()
                print(f"  Port set to {selected_port}.")
            else:
                print("  No port entered.")

        elif option == "0":
            break
        else:
            print("\n  Invalid option.")

        if option != "0":
            pause()

    return baudrate


def menu_device_settings(ser):
    while True:
        print_header("Device Settings")
        print("  -- Identity --")
        print("   1.  Set Serial Number")
        print("   2.  Set Device ID")
        print_separator()
        print("  -- Network --")
        print("   3.  Set WiFi Enabled")
        print("   4.  Set WiFi SSID & Password")
        print("   5.  Set NTP Server")
        print("   6.  Set MQTT Config")
        print("   7.  Set Server")
        print("   8.  Set API Key")
        print_separator()
        print("  -- Sensors --")
        print("   9.  Set Temperature Enabled")
        print("   10. Set Humidity Enabled")
        print("   11. Set Pressure Enabled")
        print("   12. Set Sensor Type")
        print_separator()
        print("  -- Time & Logging --")
        print("   13. Set Time Enabled")
        print("   14. Set Time")
        print("   15. Set Clock Enabled")
        print("   16. Set Logging Enabled")
        print("   17. Set Logging Interval")
        print_separator()
        print("  -- Maintenance --")
        print("   18. Test Backend Connection")
        print("   19. Reset Configuration")
        print("   20. Reboot Device")
        print_separator()
        print("   0.  Back")
        option = input("\n   Select option: ").strip()

        if option == "1":
            print_header("Set Serial Number")
            print("  Enter new serial number:")
            new_serial = input("  > ").strip()
            if new_serial:
                send_command(ser, f"SET_SERIAL {new_serial}\n", "Set Serial Number")
            else:
                print("  No serial number entered.")

        elif option == "2":
            print_header("Set Device ID")
            print("  Enter new device ID:")
            new_id = input("  > ").strip()
            if new_id:
                send_command(ser, f"SET_ID {new_id}\n", "Set Device ID")
            else:
                print("  No ID entered.")

        elif option == "3":
            print_header("Set WiFi Enabled")
            print("  Enable WiFi? (yes / no):")
            wifi_enabled = input("  > ").strip().lower()
            if wifi_enabled in ["yes", "no"]:
                send_command(
                    ser,
                    f"SET_WIFI_ENABLED {1 if wifi_enabled == 'yes' else 0}\n",
                    "Set WiFi Enabled",
                )
            else:
                print("  Invalid input. Please enter 'yes' or 'no'.")

        elif option == "4":
            print_header("Set WiFi SSID & Password")
            print("  Enter WiFi SSID:")
            ssid = input("  > ").strip()
            print("  Enter WiFi Password:")
            password = input("  > ").strip()
            if ssid and password:
                send_command(ser, f"SET_WIFI {ssid} {password}\n", "Set WiFi")
            else:
                print("  SSID and password cannot be empty.")

        elif option == "5":
            print_header("Set NTP Server")
            print("  Enter NTP server address:")
            ntp_server = input("  > ").strip()
            if ntp_server:
                send_command(ser, f"SET_NTP_SERVER {ntp_server}\n", "Set NTP Server")
            else:
                print("  NTP server address cannot be empty.")

        elif option == "6":
            print_header("Set MQTT Config")
            print("  Enter MQTT broker address:")
            mqtt_broker = input("  > ").strip()
            print("  Enter MQTT user:")
            mqtt_user = input("  > ").strip()
            print("  Enter MQTT password:")
            mqtt_password = input("  > ").strip()
            if mqtt_broker and mqtt_user and mqtt_password:
                send_command(
                    ser,
                    f"SET_MQTT_CONFIG {mqtt_broker} {mqtt_user} {mqtt_password}\n",
                    "Set MQTT Config",
                )
            else:
                print("  MQTT broker, user, and password cannot be empty.")

        elif option == "7":
            print_header("Set Server")
            print("  Enter server address:")
            server_address = input("  > ").strip()
            print("  Enter server port:")
            server_port = input("  > ").strip()
            if server_address and server_port and server_port.isdigit():
                send_command(
                    ser,
                    f"SET_SERVER {server_address} {server_port}\n",
                    "Set Server",
                )
            else:
                print(
                    "  Server address and port must be valid (port must be a number)."
                )

        elif option == "8":
            print_header("Set API Key")
            print("  Enter API key:")
            api_key = input("  > ").strip()
            if api_key:
                send_command(ser, f"SET_API_KEY {api_key}\n", "Set API Key")
            else:
                print("  API key cannot be empty.")

        elif option == "9":
            print_header("Set Temperature Enabled")
            print("  Enable temperature sensor? (yes / no):")
            temp_enabled = input("  > ").strip().lower()
            if temp_enabled in ["yes", "no"]:
                send_command(
                    ser,
                    f"SET_TEMPERATURE_ENABLED {1 if temp_enabled == 'yes' else 0}\n",
                    "Set Temperature Enabled",
                )
            else:
                print("  Invalid input. Please enter 'yes' or 'no'.")

        elif option == "10":
            print_header("Set Humidity Enabled")
            print("  Enable humidity sensor? (yes / no):")
            humidity_enabled = input("  > ").strip().lower()
            if humidity_enabled in ["yes", "no"]:
                send_command(
                    ser,
                    f"SET_HUMIDITY_ENABLED {1 if humidity_enabled == 'yes' else 0}\n",
                    "Set Humidity Enabled",
                )
            else:
                print("  Invalid input. Please enter 'yes' or 'no'.")

        elif option == "11":
            print_header("Set Pressure Enabled")
            print("  Enable pressure sensor? (yes / no):")
            pressure_enabled = input("  > ").strip().lower()
            if pressure_enabled in ["yes", "no"]:
                send_command(
                    ser,
                    f"SET_PRESSURE_ENABLED {1 if pressure_enabled == 'yes' else 0}\n",
                    "Set Pressure Enabled",
                )
            else:
                print("  Invalid input. Please enter 'yes' or 'no'.")

        elif option == "12":
            print_header("Set Sensor Type")
            print("  Available types:  0 = Disabled   30 = SHT30   40 = SHT40")
            print("  Enter sensor type:")
            sensor_type = input("  > ").strip()
            if sensor_type in ["0", "30", "40"]:
                send_command(ser, f"SET_SENSOR_TYPE {sensor_type}\n", "Set Sensor Type")
            else:
                print("  Invalid sensor type. Enter 0, 30, or 40.")

        elif option == "13":
            print_header("Set Time Enabled")
            print("  Enable time synchronization? (yes / no):")
            time_enabled = input("  > ").strip().lower()
            if time_enabled in ["yes", "no"]:
                send_command(
                    ser,
                    f"SET_TIME_ENABLED {1 if time_enabled == 'yes' else 0}\n",
                    "Set Time Enabled",
                )
            else:
                print("  Invalid input. Please enter 'yes' or 'no'.")

        elif option == "14":
            print_header("Set Time")
            print("  Enter time in format YYYY-MM-DD HH:MM:SS:")
            time_str = input("  > ").strip()
            if time_str:
                send_command(ser, f"SET_TIME {time_str}\n", "Set Time")
            else:
                print("  No time entered.")

        elif option == "15":
            print_header("Set Clock Enabled")
            print("  Enable clock? (yes / no):")
            clock_enabled = input("  > ").strip().lower()
            if clock_enabled in ["yes", "no"]:
                send_command(
                    ser,
                    f"SET_CLOCK_ENABLED {1 if clock_enabled == 'yes' else 0}\n",
                    "Set Clock Enabled",
                )
            else:
                print("  Invalid input. Please enter 'yes' or 'no'.")

        elif option == "16":
            print_header("Set Logging Enabled")
            print("  Enable logging? (yes / no):")
            logging_enabled = input("  > ").strip().lower()
            if logging_enabled in ["yes", "no"]:
                send_command(
                    ser,
                    f"SET_LOGGING_ENABLED {1 if logging_enabled == 'yes' else 0}\n",
                    "Set Logging Enabled",
                )
            else:
                print("  Invalid input. Please enter 'yes' or 'no'.")

        elif option == "17":
            print_header("Set Logging Interval")
            print("  Enter logging interval in seconds:")
            logging_interval = input("  > ").strip()
            if logging_interval.isdigit():
                send_command(
                    ser,
                    f"SET_POST_TIME {logging_interval}\n",
                    "Set Logging Interval",
                )
            else:
                print("  Invalid input. Please enter a number.")

        elif option == "18":
            print_header("Test Backend Connection")
            send_command(ser, b"TEST_BACKEND\n", "Test Backend Connection")

        elif option == "19":
            print_header("Reset Configuration")
            print("  WARNING: This will reset all device settings.")
            print("  Type CONFIRM to proceed:")
            confirm = input("  > ").strip()
            if confirm == "CONFIRM":
                send_command(ser, b"RESET_CONFIG CONFIRM\n", "Reset Configuration")
            else:
                print("  Reset cancelled.")

        elif option == "20":
            print_header("Reboot Device")
            send_command(ser, b"REBOOT\n", "Reboot Device")

        elif option == "0":
            break
        else:
            print("\n  Invalid option.")

        if option != "0":
            pause()


def main():
    ser = None

    con = sqlite3.connect("database.sqlite")
    cur = con.cursor()

    print_header("Serial Port Communication Tool")

    baudrate = cur.execute(
        "SELECT * FROM config_data WHERE name = 'baudrate'"
    ).fetchone()
    port_name = cur.execute(
        "SELECT * FROM config_data WHERE name = 'port_name'"
    ).fetchone()
    if baudrate:
        baudrate = int(baudrate[2])
    else:
        baudrate = 115200
        cur.execute(
            "INSERT INTO config_data (name, value) VALUES ('baudrate', ?)", (baudrate,)
        )
        con.commit()

    while True:
        status = (
            f"{ser.port} @ {ser.baudrate}" if ser and ser.is_open else "Not connected"
        )
        print_header("Main Menu")
        print(f"  Status : {status}\n")
        print("   1. Connect Settings")
        print("   2. Connect to device")
        print("   3. Save device configuration")
        print("   4. Saved devices")
        print("   5. Connection status")
        print("   6. Send data to device")
        print_separator()
        print("   7. Get device configuration")
        print("   8. Get current time from device")
        print("   9. Get device information")
        print("   10. Get commands list")
        print_separator()
        print("   11. Device Settings")
        print_separator()
        print("   12. Login to backend")
        print("   13. Device initialization")
        print("   14. Reset API key")
        print("   15. Search for device - USB")
        print("   16. ESP32 Device initialization")
        print("   0.  Exit")

        option = input("\n   Select option: ").strip()

        if option == "1":
            baudrate = menu_connect_settings(cur, con, baudrate)

        elif option == "2":
            print_header("Connect to Device")
            if ser and ser.is_open:
                print(f"  Already connected to {ser.port}.")
            else:
                port_name = cur.execute(
                    "SELECT value FROM config_data WHERE name = 'port_name'"
                ).fetchone()
                baudrate_row = cur.execute(
                    "SELECT value FROM config_data WHERE name = 'baudrate'"
                ).fetchone()
                if port_name and baudrate_row:
                    port_name = port_name[0]
                    baudrate = int(baudrate_row[0])
                    ser = connect_to_port(cur, port_name, baudrate)
                    if ser is None:
                        print("  Failed to connect. Check port settings and try again.")
                else:
                    print("  No port configured. Go to Connect Settings first.")

        elif option == "3":
            print_header("Save Device Configuration")
            if ser and ser.is_open:
                print("  Enter a name for this device configuration:")
                device_name = input("  > ").strip()
                if device_name:
                    save_device(cur, con, device_name, ser.port, ser.baudrate)
                else:
                    print("  No name entered. Device not saved.")
            else:
                print("  Not connected to any port. Connect first.")

        elif option == "4":
            print_header("Saved Devices")
            cur.execute("SELECT name, port, baudrate FROM devices")
            devices = cur.fetchall()
            if devices:
                print(f"  {'Name':<20} {'Port':<12} {'Baudrate'}")
                print_separator()
                for name, port, baud in devices:
                    print(f"  {name:<20} {port:<12} {baud}")
            else:
                print("  No saved devices found.")

        elif option == "5":
            print_header("Connection Status")
            if ser and ser.is_open:
                print(f"  Connected    : {ser.port}")
                print(f"  Baudrate     : {ser.baudrate}")
            else:
                print("  Not connected to any port.")

        elif option == "6":
            print_header("Send Data to Device")
            print("  Enter data to send:")
            data = input("  > ").strip()
            if data:
                try:
                    if not ser or not ser.is_open:
                        print("  ERROR: Port is not open.")
                    else:
                        ser.write(data.encode())
                        print("  Data sent. Waiting for response...")
                        sleep(0.2)
                        responses = []
                        while True:
                            response = ser.readline().decode().strip()
                            if not response:
                                break
                            responses.append(response)
                        if responses:
                            print("  Response:")
                            for resp in responses:
                                print(f"    {resp}")
                        else:
                            print("  No response from device.")
                except SerialException as e:
                    print(f"  ERROR: {e}")
            else:
                print("  No data entered.")

        elif option == "7":
            print_header("Device Configuration")
            send_command(ser, b"GET_CONFIG\n", "Configuration")

        elif option == "8":
            print_header("Device Time")
            send_command(ser, b"GET_TIME\n", "Time")

        elif option == "9":
            print_header("Device Information")
            send_command(ser, b"GET_INFO\n", "Information")

        elif option == "10":
            print_header("Device Commands")
            send_command(ser, b"GET_COMMANDS\n", "Commands")

        elif option == "11":
            menu_device_settings(ser)

        elif option == "12":
            print_header("Login to Backend")
            print("  Enter username:")
            username = input("  > ").strip()
            print("  Enter password:")
            password = input("  > ").strip()
            if username and password:
                try:
                    cur.execute("DELETE FROM config_data WHERE name = 'token'")
                    con.commit()
                    response = requests.post(
                        f"{BACKEND_URL}/api/user/token",
                        json={"username": username, "password": password},
                        timeout=5,
                    )
                    token = response.json().get("token")
                    cur.execute(
                        "INSERT INTO config_data (name, value) VALUES ('token', ?)",
                        (token,),
                    )
                    con.commit()
                    if response.status_code == 200:
                        print("  Login successful.")
                    else:
                        print(f"  Login failed: {response.text}")
                except requests.RequestException as e:
                    print(f"  ERROR: Could not connect to backend: {e}")
            else:
                print("  Username and password cannot be empty.")

        elif option == "13":
            print_header("Device Initialization")
            print("  Enter device name:")
            device_name = input("  > ").strip()
            print("  Enter device description:")
            device_description = input("  > ").strip()
            if not ser or not ser.is_open:
                port_name_row = cur.execute(
                    "SELECT value FROM config_data WHERE name = 'port_name'"
                ).fetchone()
                baudrate_row = cur.execute(
                    "SELECT value FROM config_data WHERE name = 'baudrate'"
                ).fetchone()
                if port_name_row and baudrate_row:
                    baudrate = int(baudrate_row[0])
                    ser = connect_to_port(cur, port_name_row[0], baudrate)
                else:
                    print("  No port configured. Go to Connect Settings first.")
            if not ser or not ser.is_open:
                print("  Cannot initialize device without connection.")
                continue
            info_responses = send_command(ser, b"GET_INFO\n", "Device info")
            serial_number = None
            hw_version = None
            sw_version = None
            if info_responses:
                for line in info_responses:
                    try:
                        data = json.loads(line)
                        info = data.get("info", {})
                        serial_number = info.get("serial_number")
                        hw_version = info.get("hw_version")
                        sw_version = info.get("sw_version")
                        break
                    except (json.JSONDecodeError, AttributeError):
                        continue
            if not serial_number:
                print("  ERROR: Could not read serial_number from device. Aborting.")
                continue
            print(f"  Serial Number : {serial_number}")
            print(f"  HW Version    : {hw_version}")
            print(f"  SW Version    : {sw_version}")
            token = cur.execute(
                "SELECT value FROM config_data WHERE name = 'token'"
            ).fetchone()
            if not token:
                print("  No token found. Please login to backend first.")
                continue
            try:
                response = requests.post(
                    f"{BACKEND_URL}/api/device/register",
                    json={
                        "name": device_name,
                        "description": device_description,
                        "serialNumber": serial_number,
                    },
                    headers={"Authorization": f"Bearer {token[0]}"},
                    timeout=5,
                )
                if response.status_code != 200:
                    print(f"  Failed to register device: {response.text}")
                    continue
                print("  Device registered successfully.")
                resp_json = response.json().get("data", {})
                api_key = resp_json.get("apiKey")
                device_id = resp_json.get("id")
                print(f"  Device ID     : {device_id}")
                send_command(ser, f"SET_SERIAL {serial_number}\n", "Set Serial Number")
                send_command(ser, f"SET_ID {device_id}\n", "Set Device ID")
                send_command(ser, f"SET_API_KEY {api_key}\n", "Set API Key")
                print("  Enable WiFi? (yes / no):")
                wifi_enabled = input("  > ").strip().lower()
                send_command(
                    ser,
                    f"SET_WIFI_ENABLED {1 if wifi_enabled == 'yes' else 0}\n",
                    "Set WiFi Enabled",
                )
                print("  Enter WiFi SSID:")
                ssid = input("  > ").strip()
                print("  Enter WiFi Password:")
                wifi_password = input("  > ").strip()
                if ssid and wifi_password:
                    send_command(ser, f"SET_WIFI {ssid} {wifi_password}\n", "Set WiFi")
                else:
                    print("  SSID or password empty - WiFi not configured.")
                print("  Enter NTP server address:")
                ntp_server = input("  > ").strip()
                if ntp_server:
                    send_command(
                        ser, f"SET_NTP_SERVER {ntp_server}\n", "Set NTP Server"
                    )
                print("  Enter MQTT broker address:")
                mqtt_broker = input("  > ").strip()
                print("  Enter MQTT user:")
                mqtt_user = input("  > ").strip()
                print("  Enter MQTT password:")
                mqtt_password = input("  > ").strip()
                if mqtt_broker and mqtt_user and mqtt_password:
                    send_command(
                        ser,
                        f"SET_MQTT_CONFIG {mqtt_broker} {mqtt_user} {mqtt_password}\n",
                        "Set MQTT Config",
                    )
                else:
                    print("  MQTT broker, user, and password cannot be empty.")
                print("  Enter server address:")
                server_address = input("  > ").strip()
                print("  Enter server port:")
                server_port = input("  > ").strip()
                if server_address and server_port and server_port.isdigit():
                    send_command(
                        ser,
                        f"SET_SERVER {server_address} {server_port}\n",
                        "Set Server",
                    )
                else:
                    print(
                        "  Server address and port must be valid (port must be a number)."
                    )
                print("  Enable temperature sensor? (yes / no):")
                temp_enabled = input("  > ").strip().lower()
                send_command(
                    ser,
                    f"SET_TEMPERATURE_ENABLED {1 if temp_enabled == 'yes' else 0}\n",
                    "Set Temperature Enabled",
                )
                print("  Enable humidity sensor? (yes / no):")
                humidity_enabled = input("  > ").strip().lower()
                send_command(
                    ser,
                    f"SET_HUMIDITY_ENABLED {1 if humidity_enabled == 'yes' else 0}\n",
                    "Set Humidity Enabled",
                )
                print("  Enable pressure sensor? (yes / no):")
                pressure_enabled = input("  > ").strip().lower()
                send_command(
                    ser,
                    f"SET_PRESSURE_ENABLED {1 if pressure_enabled == 'yes' else 0}\n",
                    "Set Pressure Enabled",
                )
                print("  Available types:  0 = BME280   30 = SHT30   40 = SHT40")
                print("  Enter sensor type:")
                sensor_type = input("  > ").strip()
                send_command(
                    ser,
                    f"SET_SENSOR_TYPE {sensor_type if sensor_type in ['0', '30', '40'] else '0'}\n",
                    "Set Sensor Type",
                )
                print("  Enable time synchronization? (yes / no):")
                time_enabled = input("  > ").strip().lower()
                send_command(
                    ser,
                    f"SET_TIME_ENABLED {1 if time_enabled == 'yes' else 0}\n",
                    "Set Time Enabled",
                )
                print("  Enable clock? (yes / no):")
                clock_enabled = input("  > ").strip().lower()
                send_command(
                    ser,
                    f"SET_CLOCK_ENABLED {1 if clock_enabled == 'yes' else 0}\n",
                    "Set Clock Enabled",
                )
                print("  Enable logging? (yes / no):")
                logging_enabled = input("  > ").strip().lower()
                send_command(
                    ser,
                    f"SET_LOGGING_ENABLED {1 if logging_enabled == 'yes' else 0}\n",
                    "Set Logging Enabled",
                )
                print("  Enter logging interval in seconds:")
                logging_interval = input("  > ").strip()
                if logging_interval.isdigit():
                    send_command(
                        ser,
                        f"SET_POST_TIME {logging_interval}\n",
                        "Set Logging Interval",
                    )
                else:
                    print("  Invalid interval - skipped.")
                send_command(ser, b"TEST_BACKEND\n", "Test Backend Connection")
                send_command(ser, b"REBOOT\n", "Reboot Device")
                print("  Device initialization complete.")
                print("  Device ID: ", device_id)
                print("  Serial Number: ", serial_number)
                print("  Name: ", device_name)
                print("  Backend: http://" + server_address + ":" + server_port)
                print("  WI-FI: " + ssid)
                print(
                    "  Backend test: Check device dashboard for incoming data after reboot."
                )
            except requests.RequestException as e:
                print(f"  ERROR: Could not connect to backend: {e}")

        elif option == "14":
            print_header("Reset API Key")
            print("  Confirm decision to reset API key (yes / no):")
            confirmation = input("  > ").strip().lower()
            if confirmation != "yes":
                print("  API key reset canceled.")
                continue
            if not ser or not ser.is_open:
                port_name_row = cur.execute(
                    "SELECT value FROM config_data WHERE name = 'port_name'"
                ).fetchone()
                baudrate_row = cur.execute(
                    "SELECT value FROM config_data WHERE name = 'baudrate'"
                ).fetchone()
                if port_name_row and baudrate_row:
                    baudrate = int(baudrate_row[0])
                    ser = connect_to_port(cur, port_name_row[0], baudrate)
                else:
                    print("  No port configured. Go to Connect Settings first.")
            if not ser or not ser.is_open:
                print("  Cannot reset API key without connection.")
                continue
            send_command(ser, b"GET_INFO\n", "Device info")
            token = cur.execute(
                "SELECT value FROM config_data WHERE name = 'token'"
            ).fetchone()
            if not token:
                print("  No token found. Please login to backend first.")
                continue
            print("  Enter device ID:")
            device_id = input("  > ").strip()
            try:
                response = requests.post(
                    f"{BACKEND_URL}/api/device/reset-api-key/{device_id}",
                    json={"id": device_id},
                    headers={"Authorization": f"Bearer {token[0]}"},
                    timeout=5,
                )
                if response.status_code == 200:
                    print("  API key reset successfully.")
                    api_key = response.json().get("apiKey")
                    send_only(ser, f"SET_API_KEY {api_key}\n")
                else:
                    print(f"  Failed to reset API key: {response.text}")
            except requests.RequestException as e:
                print(f"  ERROR: Could not connect to backend: {e}")

        elif option == "15":
            if ser and ser.is_open:
                ser.close()
                ser = None
            print_header("Search for Device - USB")
            ports = list_ports.comports()
            if ports:
                print("  Available USB devices:")
                found = False
                for port in ports:
                    print(f"    {port.device} - {port.description}")
                    for baud in [9600, 115200]:
                        print(f"      Testing {port.device} at {baud} baud...")
                        test_ser = connect_to_port(cur, port.device, baud)
                        if test_ser is None:
                            continue
                        info_responses = send_command(
                            test_ser, b"GET_INFO\n", "Device info"
                        )
                        serial_found = False
                        if info_responses:
                            for line in info_responses:
                                try:
                                    data = json.loads(line)
                                    info = data.get("info", {})
                                    serial_number = info.get("serial_number")
                                    send_command(test_ser, f"IDENTIFY\n", "Identify")
                                    if serial_number:
                                        print(
                                            f"      Found device with serial number: {serial_number}"
                                        )
                                        ser = test_ser
                                        found = True
                                        serial_found = True
                                        break
                                except (json.JSONDecodeError, AttributeError):
                                    continue
                        if not serial_found:
                            test_ser.close()
                        if found:
                            break
                    if found:
                        break
                if not found:
                    print("  No compatible device found.")
            else:
                print("  No USB devices found.")

        elif option == "16":
            print_header("ESP32 Device Initialization")
            if not ser or not ser.is_open:
                port_name_row = cur.execute(
                    "SELECT value FROM config_data WHERE name = 'port_name'"
                ).fetchone()
                baudrate_row = cur.execute(
                    "SELECT value FROM config_data WHERE name = 'baudrate'"
                ).fetchone()
                if port_name_row and baudrate_row:
                    baudrate = int(baudrate_row[0])
                    ser = connect_to_port(cur, port_name_row[0], baudrate)
                else:
                    print("  No port configured. Go to Connect Settings first.")
            if not ser or not ser.is_open:
                print("  Cannot initialize device without connection.")
                pause()
                continue

            info_responses = send_command(ser, b"GET_INFO\n", "Device info")
            info = parse_ok_response(info_responses, "GET_INFO")
            if not info:
                print("  ERROR: Could not read device info. Aborting.")
                pause()
                continue

            serial_number = info.get("serial_number")
            hw_version = info.get("hw_version")
            sw_version = info.get("sw_version")

            if not serial_number:
                print("  ERROR: No serial_number from device. Aborting.")
                pause()
                continue

            print(f"  Serial Number : {serial_number}")
            print(f"  HW Version    : {hw_version}")
            print(f"  SW Version    : {sw_version}")

            token = cur.execute(
                "SELECT value FROM config_data WHERE name = 'token'"
            ).fetchone()
            if not token:
                print("  No token found. Please login to backend first (option 12).")
                pause()
                continue

            print("  Enter device name:")
            device_name = input("  > ").strip()
            print("  Enter device description:")
            device_description = input("  > ").strip()

            try:
                response = requests.post(
                    f"{BACKEND_URL}/api/device/register",
                    json={
                        "name": device_name,
                        "description": device_description,
                        "serialNumber": serial_number,
                    },
                    headers={"Authorization": f"Bearer {token[0]}"},
                    timeout=5,
                )
                if response.status_code != 200:
                    print(f"  Failed to register device: {response.text}")
                    pause()
                    continue
                print("  Device registered successfully.")
                resp_json = response.json().get("data", {})
                api_key = resp_json.get("apiKey")
                device_id = resp_json.get("id")
                print(f"  Device ID : {device_id}")
            except requests.RequestException as e:
                print(f"  ERROR: Could not connect to backend: {e}")
                pause()
                continue

            send_command(ser, f"WRITE_IDS,{device_id}\n", "Set Device ID")
            send_command(ser, f"WRITE_API_KEY,{api_key}\n", "Set API Key")

            print("  Enable WiFi? (yes / no):")
            wifi_enabled = input("  > ").strip().lower()
            send_command(
                ser,
                f"WRITE_WIFI_ENABLED,{1 if wifi_enabled == 'yes' else 0}\n",
                "Set WiFi Enabled",
            )

            print("  Enter WiFi SSID:")
            ssid = input("  > ").strip()
            print("  Enter WiFi Password:")
            wifi_password = input("  > ").strip()
            if ssid and wifi_password:
                send_command(ser, f"WRITE_WIFI,{ssid},{wifi_password}\n", "Set WiFi")
            else:
                print("  SSID or password empty - WiFi not configured.")

            print("  Enter MQTT broker address:")
            mqtt_broker = input("  > ").strip()
            print("  Enter NTP server address:")
            ntp_server = input("  > ").strip()
            if mqtt_broker and ntp_server:
                send_command(
                    ser,
                    f"WRITE_SERVERS,{mqtt_broker},{ntp_server}\n",
                    "Set Servers",
                )

            print("  Enter MQTT username:")
            mqtt_user = input("  > ").strip()
            print("  Enter MQTT password:")
            mqtt_password = input("  > ").strip()
            if mqtt_user and mqtt_password:
                send_command(
                    ser,
                    f"WRITE_MQTT_CREDENTIALS,{mqtt_user},{mqtt_password}\n",
                    "Set MQTT Credentials",
                )

            send_command(ser, b"RESET\n", "Reboot Device")

            print_separator()
            print(f"  ESP32 initialization complete.")
            print(f"  Device ID     : {device_id}")
            print(f"  Serial Number : {serial_number}")
            print(f"  Name          : {device_name}")
            print(f"  MQTT broker   : {mqtt_broker}")
            print(f"  WiFi SSID     : {ssid}")

        elif option == "0":
            print_header("Goodbye")
            if ser and ser.is_open:
                ser.close()
            print("  Exiting application.\n")
            break

        else:
            print("\n  Invalid option. Please try again.")

        if option not in ("0", "1", "11"):
            pause()


if __name__ == "__main__":
    main()
