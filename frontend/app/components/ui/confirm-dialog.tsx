import Dialog from '~/components/ui/dialog'

export default function ConfirmDialog({
	onConfirm,
	onCancel,
	title = 'Confirm deletion',
	message = 'Are you sure you want to delete this item? This action cannot be undone.',
	confirmLabel = 'Delete',
	confirmClassName = 'bg-red-600 hover:bg-red-700',
}: {
	onConfirm: () => void
	onCancel: () => void
	title?: string
	message?: string
	confirmLabel?: string
	confirmClassName?: string
}) {
	return (
		<Dialog title={title} onClose={onCancel}>
			<div className='flex flex-col gap-4'>
				<p className='text-sm text-slate-600'>{message}</p>
				<div className='flex justify-end gap-2'>
					<button
						onClick={onCancel}
						className='rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all cursor-pointer'>
						Cancel
					</button>
					<button
						onClick={onConfirm}
						className={`rounded-lg px-4 py-2 text-sm font-medium text-white active:scale-95 transition-all cursor-pointer ${confirmClassName}`}>
						{confirmLabel}
					</button>
				</div>
			</div>
		</Dialog>
	)
}
