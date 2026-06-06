import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  FormControl,
  FormLabel,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
// We'll need to create inventorySlice and its actions, but for now we'll handle locally and then refetch.
// Alternatively, we can dispatch actions if we have them.
// Since we haven't created inventorySlice, we'll use local state and then refetch after closing.
// We'll pass a refetch function from the page, but for simplicity we'll use window.location.reload() or a callback.
// Let's change the approach: we'll accept a refetch function as a prop.
// However, to keep it simple, we'll just reset and let the parent handle refetching by passing a callback.
// We'll change the modal to accept a onComplete callback.

const AddEditInventoryModal = ({ isOpen, onClose, inventoryItem, onComplete }) => {
  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    quantity: '',
    unit: '',
    category: '',
  })

  const [loading, setLoading] = useState(false)
  const user = useSelector((state) => state.userAuth.userInfo)
  const toast = useToast()

  useEffect(() => {
    if (inventoryItem) {
      setFormData(inventoryItem)
    } else {
      resetForm();
    }
  }, [inventoryItem, isOpen]); // Also reset when modal opens

  const resetForm = () => {
    setFormData({
      itemName: '',
      description: '',
      quantity: '',
      unit: '',
      category: '',
    })
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
      if (inventoryItem) {
        console.log(formData)
        const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/inventory/${inventoryItem._id}`, formData, config);
        // Assuming we have an updateInventory action in inventorySlice, but we don't have it yet.
        // We'll just call onComplete if provided.
        if (onComplete) onComplete();
      } else {
        const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/inventory`, formData, config);
        if (onComplete) onComplete();
      }
      onClose();
    } catch (err) {
      console.error('Error saving inventory item:', err.message)
      toast({
        title: 'Error Occured',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'bottom-right'
      })
    } finally {
      setLoading(false)
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{inventoryItem ? 'Edit Inventory Item' : 'Add Inventory Item'}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl mb={4} isRequired>
            <FormLabel>Item Name</FormLabel>
            <Input
              name="itemName"
              value={formData.itemName}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>Description</FormLabel>
            <Input
              name="description"
              value={formData.description}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl mb={4} isRequired>
            <FormLabel>Quantity</FormLabel>
            <Input
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              type="number"
              min="1"
            />
          </FormControl>
          <FormControl mb={4} isRequired>
            <FormLabel>Unit</FormLabel>
            <Input
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              placeholder="pcs, kg, liters, etc."
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>Category</FormLabel>
            <Input
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="Stationery, Electronics, Furniture, etc."
            />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="blue" mr={3} onClick={handleSubmit} isLoading={loading}>
            {inventoryItem ? 'Update' : 'Add'}
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddEditInventoryModal;
