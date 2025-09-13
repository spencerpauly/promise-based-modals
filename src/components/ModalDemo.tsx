import React, { useState } from 'react';
import { useConfirmation } from '../hooks/useConfirmation';
import { ConfirmationModal } from './ConfirmationModal';

export const ModalDemo: React.FC = () => {
	const { showConfirmation } = useConfirmation();

	// Old way: useState approach
	const [showConfirmDialog, setShowConfirmDialog] = useState(false);
	const [pendingData, setPendingData] = useState<string | null>(null);
	const [oldWayResult, setOldWayResult] = useState<string>('');

	// New way: Promise-based approach result
	const [newWayResult, setNewWayResult] = useState<string>('');

	// Mock data to save
	const formData = 'Important user data';

	// Simulate saving to database
	const saveToDatabase = async (data: string): Promise<void> => {
		return new Promise((resolve) => {
			setTimeout(() => {
				console.log('Saved to database:', data);
				resolve();
			}, 1000);
		});
	};

	// OLD WAY: useState approach
	const handleSaveOldWay = (data: string) => {
		setPendingData(data);
		setShowConfirmDialog(true);
	};

	const handleConfirmOldWay = async () => {
		setShowConfirmDialog(false);
		if (pendingData) {
			await saveToDatabase(pendingData);
			setOldWayResult('Data saved successfully! (Old way)');
			setPendingData(null);
		}
	};

	const handleCancelOldWay = () => {
		setShowConfirmDialog(false);
		setOldWayResult('Save cancelled (Old way)');
		setPendingData(null);
	};

	// NEW WAY: Promise-based approach
	const handleSaveNewWay = async () => {
		const isConfirmed = await showConfirmation({
			title: 'Save Changes?',
			message: 'This will overwrite your existing data.',
			confirmText: 'Save',
			cancelText: 'Cancel',
		});

		if (isConfirmed) {
			await saveToDatabase(formData);
			setNewWayResult('Data saved successfully! (New way)');
		} else {
			setNewWayResult('Save cancelled (New way)');
		}
	};

	return (
		<div className='max-w-4xl mx-auto p-8'>
			<h1 className='text-3xl font-bold text-center mb-8'>
				Promise-based Modals vs useState Modals
			</h1>

			<div className='grid md:grid-cols-2 gap-8'>
				{/* OLD WAY */}
				<div className='bg-red-50 p-6 rounded-lg border border-red-200'>
					<h2 className='text-xl font-semibold text-red-800 mb-4'>❌ Old Way: useState Approach</h2>

					<div className='mb-4'>
						<p className='text-sm text-gray-600 mb-2'>Complex state management:</p>
						<div className='bg-white p-3 rounded border text-xs text-gray-700'>
							<div>showConfirmDialog: {showConfirmDialog.toString()}</div>
							<div>pendingData: {pendingData || 'null'}</div>
						</div>
					</div>

					<button
						onClick={() => handleSaveOldWay(formData)}
						className='w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition-colors mb-4'
					>
						Save Changes (Old Way)
					</button>

					{oldWayResult && <div className='text-sm font-medium text-red-700'>{oldWayResult}</div>}

					{/* The modal that needs to be declared in JSX */}
					<ConfirmationModal
						modalId='old-way-modal'
						isOpen={showConfirmDialog}
						onClose={handleCancelOldWay}
						onOpen={() => setShowConfirmDialog(true)}
						onToggle={() => setShowConfirmDialog(!showConfirmDialog)}
						title='Save changes?'
						message='This will overwrite your existing data.'
						confirmText='Save'
						cancelText='Cancel'
						onConfirm={handleConfirmOldWay}
						onCancel={handleCancelOldWay}
					/>
				</div>

				{/* NEW WAY */}
				<div className='bg-green-50 p-6 rounded-lg border border-green-200'>
					<h2 className='text-xl font-semibold text-green-800 mb-4'>✅ New Way: Promise-based</h2>

					<div className='mb-4'>
						<p className='text-sm text-gray-600 mb-2'>Clean, linear code flow:</p>
						<div className='bg-white p-3 rounded border text-xs text-gray-700'>
							<div>No modal state to manage!</div>
							<div>Just await the user&apos;s response</div>
						</div>
					</div>

					<button
						onClick={handleSaveNewWay}
						className='w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition-colors mb-4'
					>
						Save Changes (New Way)
					</button>

					{newWayResult && <div className='text-sm font-medium text-green-700'>{newWayResult}</div>}
				</div>
			</div>

			{/* Code Examples */}
			<div className='mt-12'>
				<h2 className='text-2xl font-semibold mb-6'>Code Comparison</h2>

				<div className='grid md:grid-cols-2 gap-6'>
					<div>
						<h3 className='text-lg font-semibold text-red-800 mb-3'>Old Way (useState)</h3>
						<pre className='bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm'>
							{`const [showDialog, setShowDialog] = useState(false);
const [pendingData, setPendingData] = useState(null);

const handleSave = (data) => {
  setPendingData(data);
  setShowDialog(true);
};

const handleConfirm = async () => {
  setShowDialog(false);
  if (pendingData) {
    await saveToDatabase(pendingData);
    toast.success('Saved!');
    setPendingData(null);
  }
};

// Plus JSX for the modal...`}
						</pre>
					</div>

					<div>
						<h3 className='text-lg font-semibold text-green-800 mb-3'>New Way (Promise-based)</h3>
						<pre className='bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm'>
							{`const { showConfirmation } = useConfirmation();

const handleSave = async () => {
  const isConfirmed = await showConfirmation({
    title: 'Save Changes?',
    message: 'This will overwrite data.'
  });

  if (isConfirmed) {
    await saveToDatabase(formData);
    toast.success('Saved!');
  }
};

// No modal JSX needed!`}
						</pre>
					</div>
				</div>
			</div>
		</div>
	);
};
