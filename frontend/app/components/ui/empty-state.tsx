export default function EmptyState({ message }: { message: string }) {
	return (
		<div className='rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-400'>{message}</div>
	)
}
