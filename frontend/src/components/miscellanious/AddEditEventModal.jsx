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

const AddEditEventModal = ({ isOpen, onClose, event, onComplete }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventDate: '',
    location: '',
    organizer: '',
  })

  const [loading, setLoading] = useState(false)
  const user = useSelector((state) => state.userAuth.userInfo)
  const toast = useToast()

  useEffect(() => {
    if (event) {
      setFormData(event)
    } else {
      resetForm();
    }
  }, [event, isOpen]);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      eventDate: '',
      location: '',
      organizer: '',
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
      if (event) {
        const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/events/${event._id}`, formData, config);
        if (onComplete) onComplete();
      } else {
        const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/events`, formData, config);
        if (onComplete) onComplete();
      }
      onClose();
    } catch (err) {
      console.error('Error saving event:', err.message)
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
        <ModalHeader>{event ? 'Edit Event' : 'Add Event'}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl mb={4} isRequired>
            <FormLabel>Title</FormLabel>
            <Input
              name="title"
              value={formData.title}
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
            <FormLabel>Event Date</FormLabel>
            <Input
              type="date"
              name="eventDate"
              value={formData?.eventDate?.split('T')[0]}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>Location</FormLabel>
            <Input
              name="location"
              value={formData.location}
              onChange={handleChange}
            />
          </FormControl>
          <FormControl mb={4}>
            <FormLabel>Organizer</FormLabel>
            <Input
              name="organizer"
              value={formData.organizer}
              onChange={handleChange}
            />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="blue" mr={3} onClick={handleSubmit} isLoading={loading}>
            {event ? 'Update' : 'Add'}
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddEditEventModal;
