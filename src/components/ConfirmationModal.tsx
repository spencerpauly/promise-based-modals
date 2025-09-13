import React from 'react';
import { GlobalModalProps } from './GlobalModalProvider';

interface ConfirmationModalProps extends GlobalModalProps {
	title?: string;
	message?: string;
	confirmText?: string;
	cancelText?: string;
	onConfirm?: () => void;
	onCancel?: () => void;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
	isOpen,
	onClose,
	title = 'Confirm Action',
	message = 'Are you sure you want to proceed?',
	confirmText = 'Confirm',
	cancelText = 'Cancel',
	onConfirm,
	onCancel,
}) => {
	if (!isOpen) return null;

	const handleConfirm = () => {
		onConfirm?.();
		onClose();
	};

	const handleCancel = () => {
		onCancel?.();
		onClose();
	};

	return (
		<div className='fixed inset-0 z-50 flex items-center justify-center'>
			<div className='fixed inset-0 bg-black bg-opacity-50' onClick={handleCancel} />
			<div className='relative bg-white rounded-lg shadow-lg p-6 max-w-md w-full mx-4'>
				<h3 className='text-lg font-semibold text-gray-900 mb-2'>{title}</h3>
				<p className='text-gray-600 mb-6'>{message}</p>
				<div className='flex gap-3 justify-end'>
					<button
						onClick={handleCancel}
						className='px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors'
					>
						{cancelText}
					</button>
					<button
						onClick={handleConfirm}
						className='px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors'
					>
						{confirmText}
					</button>
				</div>
			</div>
		</div>
	);
};
