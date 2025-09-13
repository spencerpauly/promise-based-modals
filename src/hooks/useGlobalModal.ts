import { useContext } from 'react';

import { GlobalModalContext } from '../components/GlobalModalProvider';

export const useGlobalModal = () => {
	const context = useContext(GlobalModalContext);
	if (!context) {
		throw new Error('useGlobalModal must be used within a GlobalModalProvider');
	}
	return context;
};
