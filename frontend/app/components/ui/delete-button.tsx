export default function DeleteButton({ onClick }: { onClick: () => void }) {
	return (
		<button
			className='rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-600 hover:text-white active:scale-95 cursor-pointer'
			onClick={onClick}>
			Delete
		</button>
	)
}
