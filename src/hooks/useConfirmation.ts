import { useGlobalModal } from './useGlobalModal';
import { ConfirmationModal } from '../components/ConfirmationModal';

interface ConfirmationOptions {
	title?: string;
	message?: string;
	confirmText?: string;
	cancelText?: string;
}

export const useConfirmation = () => {
	const { show } = useGlobalModal();

	const showConfirmation = (options?: ConfirmationOptions): Promise<boolean> => {
		return new Promise((resolve) => {
			show((props) => (
				<ConfirmationModal
					{...props}
					{...options}
					onConfirm={() => resolve(true)}
					onCancel={() => resolve(false)}
				/>
			));
		});
	};

	return { showConfirmation };
};
