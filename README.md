# Don't use useState for modals: Promise-based modals in React

What if you could trigger modals as simple as this?

```tsx
const handleSave = async () => {
  const isConfirmed = await showConfirmationModal();

  if (isConfirmed) {
    await saveToDatabase(formData);
    toast.success("Data saved successfully!");
  }
};

return (
  <button onClick={handleSave}>
    Save Changes
  </button>
);
```

Instead of this mess:

```tsx
const [showConfirmDialog, setShowConfirmDialog] = useState(false);
const [pendingData, setPendingData] = useState(null);

const handleSave = (data) => {
  setPendingData(data);
  setShowConfirmDialog(true);
};

const handleConfirm = async () => {
  setShowConfirmDialog(false);
  if (pendingData) {
    await saveToDatabase(pendingData);
    toast.success("Data saved successfully!");
    setPendingData(null);
  }
};

const handleCancel = () => {
  setShowConfirmDialog(false);
  setPendingData(null);
};

return (
  <>
    <button onClick={() => handleSave(formData)}>
      Save Changes
    </button>

    <ConfirmDialog
      isOpen={showConfirmDialog}
      title="Save changes?"
      message="This will overwrite your existing data."
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  </>
);
```

## The useState Modal Problem

If you've built React apps with multiple modals, you've probably experienced this pain:

- **State scattered everywhere**: Each modal needs its own `useState` call
- **Prop drilling nightmares**: Passing modal state through multiple components
- **Complex control flows**: Following the chain of what triggers what becomes impossible
- **Maintenance hell**: Adding a new modal means touching multiple files and components

The traditional approach treats modals as declarative UI elements that you toggle with state. But modals are fundamentally different - they're **interactions** that happen in response to user actions, not static UI that renders based on data.

## Promise-based Modals: A Better Way

Promise-based modals work just like popular toast libraries (react-toastify, sonner, etc.) - you call a function and get a result back. This approach treats modals as what they really are: **asynchronous user interactions**.

Just like you can call `toast.success("Done!")` from anywhere in your app, you should be able to call `showModal(<MyDialog />)` and await the user's response.

Benefits:

- **Linear code flow**: No more managing state across renders
- **Easier debugging**: The interaction logic is all in one place
- **Better UX patterns**: Natural support for complex workflows
- **Less boilerplate**: No more useState, useEffect, or prop drilling for modal state

## Implementation

Here's the complete implementation that makes this possible:

```tsx
import type { ReactElement } from "react";
import React, { useCallback, useState } from "react";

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

export const GlobalModalContext =
  React.createContext<GlobalModalContextProps | null>(null);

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
    [],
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
        return false; // modal can't be open, because modal is not registered
      }

      return _isOpen[id] || false;
    },
    [modals, _isOpen],
  );

  const open = useCallback((id: string) => {
    setIsOpen((c) => ({ ...c, [id]: true }));
  }, []);

  // Close & unregister modal
  const close = useCallback(
    (id: string) => {
      setIsOpen((c) => ({ ...c, [id]: false }));

      // Give some time for the hide animation to finish before removing modal completely
      setTimeout(() => modals[id] && unregisterModal(id), 500);
    },
    [modals, unregisterModal],
  );

  const toggle = useCallback(
    (id: string) => {
      if (isOpen(id)) {
        close(id);
      } else {
        open(id);
      }
    },
    [isOpen, close, open],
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
    [_isOpen, close, open, toggle],
  );

  // Register & open modal
  const show = useCallback(
    (render: (props: GlobalModalProps) => React.ReactElement) => {
      const modalId = Math.random().toString(36).slice(2);
      registerModal(modalId, render);
      open(modalId);
      return modalId;
    },
    [registerModal, open],
  );

  const ctxValue = {
    show: show,
  };

  return (
    <GlobalModalContext.Provider value={ctxValue}>
      {Object.entries(modals).map(([id, render]) =>
        render ? (
          <React.Fragment key={id}>{render(getModalProps(id))}</React.Fragment>
        ) : null,
      )}
      {children}
    </GlobalModalContext.Provider>
  );
};
```

### Hook for easy usage:

```tsx
import { useContext } from "react";

import { GlobalModalContext } from "./GlobalModalProvider";

export const useGlobalModal = () => {
  const context = useContext(GlobalModalContext);
  if (!context) {
    throw new Error("useGlobalModal must be used within a GlobalModalProvider");
  }
  return context;
};
```

### How to use it:

```tsx
const MyComponent = () => {
  const { show } = useGlobalModal();

  const handleAction = async () => {
    const modalId = show((props) => (
      <MyModal {...props}>
        <p>Are you sure?</p>
        <button onClick={props.onClose}>Cancel</button>
        <button onClick={props.onClose}>Confirm</button>
      </MyModal>
    ));

    // Modal is now showing, user can interact with it
  };

  return <button onClick={handleAction}>Show Modal</button>;
};
```

## Wrap your app:

```tsx
function App() {
  return (
    <GlobalModalProvider>
      <YourApp />
    </GlobalModalProvider>
  );
}
```

That's it! Now you can show modals from anywhere in your app without managing state, prop drilling, or complex control flows. Your modal interactions become as simple as function calls, just like they should be.
