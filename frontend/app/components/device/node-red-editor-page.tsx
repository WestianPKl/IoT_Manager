export default function NodeRedEditorPage() {
	return (
		<div className='-m-6 lg:-m-8 h-[calc(100%+3rem)] lg:h-[calc(100%+4rem)] w-[calc(100%+3rem)] lg:w-[calc(100%+4rem)]'>
			<iframe src='/node-red' title='Node-RED Editor' className='h-full w-full border-0' />
		</div>
	)
}
