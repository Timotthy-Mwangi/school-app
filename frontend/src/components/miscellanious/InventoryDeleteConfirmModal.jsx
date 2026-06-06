import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
// We'll need to create inventorySlice and its delete action, but for now we'll handle locally.
const InventoryDeleteConfirmModal = ({ isOpen, onClose, inventoryItem, onComplete }) => {
  const user = useSelector(state => state.userAuth.userInfo)
  const toast = useToast()

  const handleDelete = async () => {
    const config = {
      headers: {
        Authorization: `Bearer ${user.token}`,
      },
    };
    try {
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/inventory/${inventoryItem._id}`, config);
      
      // If we had a deleteInventory action in inventorySlice, we'd dispatch it.
      // For now, we'll call onComplete if provided.
      if (onComplete) onComplete();
      onClose();
    } catch (err) {
      console.error('Error deleting inventory item:', err);
      toast({
        title: 'Error Occured',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'bottom-right'
      })
    }
  };

  return (
    <Modal size='lg' isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Delete Confirmation</ModalHeader>
        <ModalCloseButton />
        <ModalBody>Are you sure you want to delete this inventory item? This action cannot be undone.</ModalBody>
        <ModalFooter>
          <Button colorScheme="red" mr={3} onClick={handleDelete}>Delete</Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default InventoryDeleteConfirmModal;
