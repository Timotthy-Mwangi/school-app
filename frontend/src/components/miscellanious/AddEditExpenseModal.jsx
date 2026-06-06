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

const AddEditExpenseModal = ({ isOpen, onClose, expense, onComplete }) => {
  const [formData, setFormData] = useState({
    expenseTitle: '',
    description: '',
    amount: '',
    expenseDate: '',
    category: '',
  })

  const [loading, setLoading] = useState(false)
  const user = useSelector((state) => state.userAuth.userInfo)
  const toast = useToast()

  useEffect(() => {
    if (expense) {
      setFormData(expense)
    } else {
      resetForm();
    }
  }, [expense, isOpen]);

  const resetForm = () => {
    setFormData({
      expenseTitle: '',
      description: '',
      amount: '',
      expenseDate: '',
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
      if (expense) {
        const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/expenses/${expense._id}`, formData, config);
        if (onComplete) onComplete();
      } else {
        const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/expenses`, formData, config);
        if (onComplete) onComplete();
      }
      onClose();
    } catch (err) {
      console.error('Error saving expense:', err.message)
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
        <ModalHeader>{expense ? 'Edit Expense' : 'Add Expense'}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl mb={4} isRequired>
            <FormLabel>Expense Title</FormLabel>
            <Input
              name="expenseTitle"
              value={formData.expenseTitle}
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
            <FormLabel>Amount</FormLabel>
            <Input
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              type="number"
              min="0"
            />
          </FormControl>
          <FormControl mb={4} isRequired>
            <FormLabel>Expense Date</FormLabel>
            <Input
              type="date"
              name="expenseDate"
              value={formData?.expenseDate?.split('T')[0]}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>Category</FormLabel>
            <Input
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="Utilities, Maintenance, Salaries, etc."
            />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="blue" mr={3} onClick={handleSubmit} isLoading={loading}>
            {expense ? 'Update' : 'Add'}
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddEditExpenseModal;
