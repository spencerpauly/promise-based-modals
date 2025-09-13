import type { ReactElement } from 'react';
import React, { useCallback, useState } from 'react';

export type GlobalModalProps = {
	modalId: string;
	isOpen: boolean;
	onClose: () => void;
	onOpen: () => void;
	onToggle: () => void;
};

type GlobalModalContextProps = {
	show: (render: (props: GlobalModalProps) => React.ReactElement) => string;
};

export const GlobalModalContext = React.createContext<GlobalModalContextProps | null>(null);

interface GlobalModalProviderProps {
	children: React.ReactNode;
}

const useModalStore = () => {
	const [modals, setModals] = useState<
		Record<string, ((props: GlobalModalProps) => ReactElement) | null>
	>({});

	const registerModal = useCallback(
		(id: string, render: (props: GlobalModalProps) => ReactElement) => {
			setModals((c) => ({ ...c, [id]: render }));
		},
		[]
	);

	const unregisterModal = useCallback((id: string) => {
		setModals((c) => ({ ...c, [id]: null }));
	}, []);

	return {
		modals,
		registerModal,
		unregisterModal,
	};
};

export const GlobalModalProvider = ({ children }: GlobalModalProviderProps) => {
	const { modals, registerModal, unregisterModal } = useModalStore();
	const [_isOpen, setIsOpen] = useState<Record<string, boolean>>({});

	const isOpen = useCallback(
		(id: string) => {
			if (!modals[id]) {
				return false;
			}

			return _isOpen[id] || false;
		},
		[modals, _isOpen]
	);

	const open = useCallback((id: string) => {
		setIsOpen((c) => ({ ...c, [id]: true }));
	}, []);

	const close = useCallback(
		(id: string) => {
			setIsOpen((c) => ({ ...c, [id]: false }));

			setTimeout(() => modals[id] && unregisterModal(id), 500);
		},
		[modals, unregisterModal]
	);

	const toggle = useCallback(
		(id: string) => {
			if (isOpen(id)) {
				close(id);
			} else {
				open(id);
			}
		},
		[isOpen, close, open]
	);

	const getModalProps = useCallback(
		(id: string) => {
			return {
				modalId: id,
				isOpen: _isOpen[id] || false,
				onClose: () => close(id),
				onOpen: () => open(id),
				onToggle: () => toggle(id),
			};
		},
		[_isOpen, close, open, toggle]
	);

	const show = useCallback(
		(render: (props: GlobalModalProps) => React.ReactElement) => {
			const modalId = Math.random().toString(36).slice(2);
			registerModal(modalId, render);
			open(modalId);
			return modalId;
		},
		[registerModal, open]
	);

	const ctxValue = {
		show: show,
	};

	return (
		<GlobalModalContext.Provider value={ctxValue}>
			{Object.entries(modals).map(([id, render]) =>
				render ? <React.Fragment key={id}>{render(getModalProps(id))}</React.Fragment> : null
			)}
			{children}
		</GlobalModalContext.Provider>
	);
};
