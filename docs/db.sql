-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               9.1.0 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.14.0.7165
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- Dumping structure for table iot_manager_dev.data_last_value
CREATE TABLE IF NOT EXISTS `data_last_value` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `parameter_id` int NOT NULL,
  `data_log_id` int NOT NULL,
  `value` varchar(45) NOT NULL,
  `recorded_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_data_last_value_value` (`device_id`,`parameter_id`),
  KEY `fk_data_last_value_device_idx` (`device_id`),
  KEY `fk_data_last_value_parameter_idx` (`parameter_id`),
  KEY `fk_data_last_value_data_log_idx` (`data_log_id`),
  CONSTRAINT `fk_data_last_value_data_log` FOREIGN KEY (`data_log_id`) REFERENCES `data_log` (`id`),
  CONSTRAINT `fk_data_last_value_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`),
  CONSTRAINT `fk_data_last_value_parameter` FOREIGN KEY (`parameter_id`) REFERENCES `data_parameter` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.data_log
CREATE TABLE IF NOT EXISTS `data_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `parameter_id` int NOT NULL,
  `value` varchar(45) NOT NULL,
  `recorded_at` datetime NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_data_log_device_idx` (`device_id`),
  KEY `fk_data_log_parameter_idx` (`parameter_id`),
  CONSTRAINT `fk_data_log_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`),
  CONSTRAINT `fk_data_log_parameter` FOREIGN KEY (`parameter_id`) REFERENCES `data_parameter` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=26979 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for view iot_manager_dev.data_log_view
-- Creating temporary table to overcome VIEW dependency errors
CREATE TABLE `data_log_view` (
	`id` INT NOT NULL,
	`device_id` INT NOT NULL,
	`parameter_id` INT NOT NULL,
	`parameter_name` VARCHAR(1) NOT NULL COLLATE 'utf8mb4_0900_ai_ci',
	`unit` VARCHAR(1) NULL COLLATE 'utf8mb4_0900_ai_ci',
	`value` VARCHAR(1) NOT NULL COLLATE 'utf8mb4_0900_ai_ci',
	`recorded_at` DATETIME NOT NULL,
	`created_at` DATETIME NOT NULL
);

-- Dumping structure for table iot_manager_dev.data_parameter
CREATE TABLE IF NOT EXISTS `data_parameter` (
  `id` int NOT NULL AUTO_INCREMENT,
  `key` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` varchar(45) DEFAULT NULL,
  `unit` varchar(45) DEFAULT NULL,
  `data_type` enum('number','text','boolean') NOT NULL,
  `is_visible` tinyint DEFAULT '1',
  `icon` varchar(45) DEFAULT NULL,
  `color` varchar(45) DEFAULT NULL,
  `display_order` int DEFAULT '0',
  `decimal_places` int DEFAULT '0',
  `created_by_id` int NOT NULL,
  `updated_by_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_data_parameter_key` (`key`),
  KEY `fk_data_parameter_creator_idx` (`created_by_id`),
  KEY `fk_data_parameter_editor_idx` (`updated_by_id`),
  CONSTRAINT `fk_data_parameter_creator` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_data_parameter_editor` FOREIGN KEY (`updated_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device
CREATE TABLE IF NOT EXISTS `device` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `icon` varchar(255) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `serial_number` varchar(255) NOT NULL,
  `api_key_hash` varchar(255) DEFAULT NULL,
  `is_active` tinyint DEFAULT '0',
  `has_camera` tinyint DEFAULT '0',
  `has_radar` tinyint DEFAULT '0',
  `has_sensor` tinyint DEFAULT '0',
  `has_charts` tinyint DEFAULT '0',
  `location` varchar(255) DEFAULT NULL,
  `device_group_id` int DEFAULT NULL,
  `created_by_id` int NOT NULL,
  `updated_by_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_device_serial_number` (`serial_number`),
  KEY `fk_device_creator_idx` (`created_by_id`),
  KEY `fk_device_editor_idx` (`updated_by_id`),
  KEY `fk_device_device_group_idx` (`device_group_id`),
  CONSTRAINT `fk_device_creator` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_device_device_group` FOREIGN KEY (`device_group_id`) REFERENCES `device_groups` (`id`),
  CONSTRAINT `fk_device_editor` FOREIGN KEY (`updated_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device_alert_rule
CREATE TABLE IF NOT EXISTS `device_alert_rule` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `parameter_id` int DEFAULT NULL,
  `operator` enum('>','>=','<','<=','==','!=') DEFAULT '==',
  `value` varchar(45) DEFAULT NULL,
  `enabled` tinyint DEFAULT '0',
  `created_by_id` int NOT NULL,
  `updated_by_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_device_alert_rule_device_idx` (`device_id`),
  KEY `fk_device_alert_rule_creator_idx` (`created_by_id`),
  KEY `fk_device_alert_rule_editor_idx` (`updated_by_id`),
  KEY `fk_device_alert_rule_parameter_idx` (`parameter_id`),
  CONSTRAINT `fk_device_alert_rule_creator` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_device_alert_rule_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`),
  CONSTRAINT `fk_device_alert_rule_editor` FOREIGN KEY (`updated_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_device_alert_rule_parameter` FOREIGN KEY (`parameter_id`) REFERENCES `data_parameter` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device_alerts
CREATE TABLE IF NOT EXISTS `device_alerts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `device_alert_rule_id` int NOT NULL,
  `data_log_id` int NOT NULL,
  `user_id` int NOT NULL,
  `is_readed` tinyint DEFAULT '0',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `notified_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_device_alerts_data_log_idx` (`data_log_id`),
  KEY `fk_device_alerts_device_idx` (`device_id`),
  KEY `fk_device_alerts_device_alert_rule_idx` (`device_alert_rule_id`),
  KEY `fk_device_alerts_users_idx` (`user_id`),
  CONSTRAINT `fk_device_alerts_data_log` FOREIGN KEY (`data_log_id`) REFERENCES `data_log` (`id`),
  CONSTRAINT `fk_device_alerts_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`),
  CONSTRAINT `fk_device_alerts_device_alert_rule` FOREIGN KEY (`device_alert_rule_id`) REFERENCES `device_alerts` (`id`),
  CONSTRAINT `fk_device_alerts_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for view iot_manager_dev.device_alerts_view
-- Creating temporary table to overcome VIEW dependency errors
CREATE TABLE `device_alerts_view` (
	`id` INT NOT NULL,
	`device_id` INT NOT NULL,
	`device_name` VARCHAR(1) NOT NULL COLLATE 'utf8mb4_0900_ai_ci',
	`device_alert_rule_id` INT NOT NULL,
	`parameter_id` INT NULL,
	`parameter_name` VARCHAR(1) NULL COLLATE 'utf8mb4_0900_ai_ci',
	`rule_operator` ENUM('>','>=','<','<=','==','!=') NULL COLLATE 'utf8mb4_0900_ai_ci',
	`rule_value` VARCHAR(1) NULL COLLATE 'utf8mb4_0900_ai_ci',
	`data_log_id` INT NOT NULL,
	`user_id` INT NOT NULL,
	`log_value` VARCHAR(1) NOT NULL COLLATE 'utf8mb4_0900_ai_ci',
	`recorded_at` DATETIME NOT NULL,
	`is_readed` TINYINT NULL,
	`updated_at` DATETIME NOT NULL,
	`notified_at` DATETIME NULL
);

-- Dumping structure for table iot_manager_dev.device_cameras
CREATE TABLE IF NOT EXISTS `device_cameras` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `enabled` tinyint NOT NULL DEFAULT '1',
  `stream_type` enum('mjpeg','hls','webrtc','rtsp','local') NOT NULL DEFAULT 'mjpeg',
  `stream_url` varchar(500) DEFAULT NULL,
  `snapshot_url` varchar(500) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_device_cameras_device_idx` (`device_id`),
  CONSTRAINT `fk_device_cameras_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device_events
CREATE TABLE IF NOT EXISTS `device_events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `type` varchar(100) NOT NULL,
  `severity` enum('info','warning','error','critical') NOT NULL,
  `message` varchar(255) NOT NULL,
  `metadata` json DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_device_events_device_idx` (`device_id`),
  CONSTRAINT `fk_device_events_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=734 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device_groups
CREATE TABLE IF NOT EXISTS `device_groups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(45) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_by_id` int NOT NULL,
  `updated_by_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_device_groups_creator_idx` (`created_by_id`),
  KEY `fk_device_groups_editor_idx` (`updated_by_id`),
  CONSTRAINT `fk_device_groups_creator` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_device_groups_editor` FOREIGN KEY (`updated_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device_radar_targets
CREATE TABLE IF NOT EXISTS `device_radar_targets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_radar_id` int NOT NULL,
  `target_number` tinyint NOT NULL,
  `x` int NOT NULL,
  `y` int NOT NULL,
  `speed` int NOT NULL,
  `distance` int DEFAULT NULL,
  `resolution` smallint DEFAULT NULL,
  `detected_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_radar_targets_radar_time` (`device_radar_id`,`detected_at`),
  KEY `idx_radar_targets_time` (`detected_at`),
  CONSTRAINT `fk_device_radar_targets_radar` FOREIGN KEY (`device_radar_id`) REFERENCES `device_radars` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device_radars
CREATE TABLE IF NOT EXISTS `device_radars` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `enabled` tinyint NOT NULL DEFAULT '1',
  `radar_type` enum('ld2450','ld2410','mmwave','custom') NOT NULL DEFAULT 'custom',
  `max_distance` decimal(6,2) DEFAULT NULL,
  `angle_range` decimal(6,2) DEFAULT NULL,
  `position_x` decimal(8,3) DEFAULT NULL,
  `position_y` decimal(8,3) DEFAULT NULL,
  `rotation_deg` decimal(6,2) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_device_radars_device_idx` (`device_id`),
  CONSTRAINT `fk_device_radars_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device_status_log
CREATE TABLE IF NOT EXISTS `device_status_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `ip_address` varchar(255) DEFAULT NULL,
  `sw_version` varchar(45) DEFAULT NULL,
  `hw_version` varchar(45) DEFAULT NULL,
  `uptime` varchar(45) DEFAULT NULL,
  `rssi` varchar(45) DEFAULT NULL,
  `seen_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_device_log_device_idx` (`device_id`),
  CONSTRAINT `fk_device_log_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=119 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.device_subscription
CREATE TABLE IF NOT EXISTS `device_subscription` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_id` int NOT NULL,
  `user_id` int NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_user_device_subscription_device_idx` (`device_id`),
  KEY `fk_user_device_subscription_user_idx` (`user_id`),
  CONSTRAINT `fk_user_device_subscription_device` FOREIGN KEY (`device_id`) REFERENCES `device` (`id`),
  CONSTRAINT `fk_user_device_subscription_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.permission_access_level
CREATE TABLE IF NOT EXISTS `permission_access_level` (
  `access_level` int NOT NULL,
  `name` varchar(45) NOT NULL,
  PRIMARY KEY (`access_level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.permission_functionality
CREATE TABLE IF NOT EXISTS `permission_functionality` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(45) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.permissions
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(45) NOT NULL,
  `functionality_id` int NOT NULL,
  `access_level_id` int NOT NULL,
  `created_by_id` int NOT NULL,
  `updated_by_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_permissions_creator_idx` (`created_by_id`),
  KEY `fk_permissions_editor_idx` (`updated_by_id`),
  KEY `fk_permissions_functionality_idx` (`functionality_id`),
  KEY `fk_permissions_access_level_idx` (`access_level_id`),
  CONSTRAINT `fk_permissions_access_level` FOREIGN KEY (`access_level_id`) REFERENCES `permission_access_level` (`access_level`),
  CONSTRAINT `fk_permissions_creator` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_permissions_editor` FOREIGN KEY (`updated_by_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.session
CREATE TABLE IF NOT EXISTS `session` (
  `id` int NOT NULL AUTO_INCREMENT,
  `token_hash` varchar(255) NOT NULL,
  `user_id` int NOT NULL,
  `expires_at` datetime NOT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_session_user_idx` (`user_id`),
  CONSTRAINT `fk_session_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.user_permissions
CREATE TABLE IF NOT EXISTS `user_permissions` (
  `user_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`permission_id`),
  KEY `fk_user_permissions_permissions_idx` (`permission_id`),
  CONSTRAINT `fk_user_permissions_permissions` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`),
  CONSTRAINT `fk_user_permissions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Dumping structure for table iot_manager_dev.users
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `surname` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `avatar_big` varchar(255) DEFAULT NULL,
  `reset_password_token` varchar(255) DEFAULT NULL,
  `reset_password_expires` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Data exporting was unselected.

-- Removing temporary table and create final VIEW structure
DROP TABLE IF EXISTS `data_log_view`;
CREATE ALGORITHM=UNDEFINED SQL SECURITY DEFINER VIEW `data_log_view` AS select `dl`.`id` AS `id`,`dl`.`device_id` AS `device_id`,`dl`.`parameter_id` AS `parameter_id`,`dp`.`name` AS `parameter_name`,`dp`.`unit` AS `unit`,`dl`.`value` AS `value`,`dl`.`recorded_at` AS `recorded_at`,`dl`.`created_at` AS `created_at` from (`data_log` `dl` join `data_parameter` `dp` on((`dl`.`parameter_id` = `dp`.`id`)))
;

-- Removing temporary table and create final VIEW structure
DROP TABLE IF EXISTS `device_alerts_view`;
CREATE ALGORITHM=UNDEFINED SQL SECURITY DEFINER VIEW `device_alerts_view` AS select `da`.`id` AS `id`,`da`.`device_id` AS `device_id`,`d`.`name` AS `device_name`,`da`.`device_alert_rule_id` AS `device_alert_rule_id`,`dar`.`parameter_id` AS `parameter_id`,`dp`.`name` AS `parameter_name`,`dar`.`operator` AS `rule_operator`,`dar`.`value` AS `rule_value`,`da`.`data_log_id` AS `data_log_id`,`da`.`user_id` AS `user_id`,`dl`.`value` AS `log_value`,`dl`.`recorded_at` AS `recorded_at`,`da`.`is_readed` AS `is_readed`,`da`.`updated_at` AS `updated_at`,`da`.`notified_at` AS `notified_at` from ((((`device_alerts` `da` join `device` `d` on((`da`.`device_id` = `d`.`id`))) join `device_alert_rule` `dar` on((`da`.`device_alert_rule_id` = `dar`.`id`))) join `data_log` `dl` on((`da`.`data_log_id` = `dl`.`id`))) left join `data_parameter` `dp` on((0 <> `dar`.`parameter_id`)))
;

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
