import { Frame } from '@/components/site/shell/frame';
import { Waiting } from '@/components/site/start/waiting';

export default function Loading() {
	return (
		<Frame closing={false}>
			<Waiting />
		</Frame>
	);
}
