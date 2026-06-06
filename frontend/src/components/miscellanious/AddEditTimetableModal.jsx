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
  Select,
  Checkbox,
  CheckboxGroup,
  FormLabel as CheckboxFormLabel,
  HStack,
  VStack,
  Text,
} from '@chakra-ui/react';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const AddEditTimetableModal = ({ isOpen, onClose, timetableEntry, onComplete }) => {
  const [formData, setFormData] = useState({
    level: '',
    stream: '',
    dayOfWeek: [], // Changed to array to support multiple days
    startTime: '',
    endTime: '',
    subject: [], // Changed to array to support multiple subjects
    teacher: '', // We'll assume we are passing the teacher's _id, but for simplicity we'll handle as string.
    // In a real app, we might have a dropdown for teachers.
  })

  const [loading, setLoading] = useState(false)
  const user = useSelector((state) => state.userAuth.userInfo)
  const toast = useToast()

  useEffect(() => {
    if (timetableEntry) {
      // Convert string values to arrays if needed for backward compatibility
      setFormData({
        ...timetableEntry,
        dayOfWeek: Array.isArray(timetableEntry.dayOfWeek) ? timetableEntry.dayOfWeek : (timetableEntry.dayOfWeek ? [timetableEntry.dayOfWeek] : []),
        subject: Array.isArray(timetableEntry.subject) ? timetableEntry.subject : (timetableEntry.subject ? [timetableEntry.subject] : []),
      });
    } else {
      resetForm();
    }
  }, [timetableEntry, isOpen]);

  const resetForm = () => {
    setFormData({
      level: '',
      stream: '',
      dayOfWeek: [],
      startTime: '',
      endTime: '',
      subject: [],
      teacher: '',
    })
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDayOfWeekChange = (checkedDay) => {
    setFormData(prev => {
      const dayOfWeek = [...prev.dayOfWeek];
      const index = dayOfWeek.indexOf(checkedDay);
      if (index === -1) {
        dayOfWeek.push(checkedDay);
      } else {
        dayOfWeek.splice(index, 1);
      }
      return { ...prev, dayOfWeek };
    });
  };

  const handleSubjectChange = (selectedSubjects) => {
    setFormData({ ...formData, subject: selectedSubjects });
  };

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
      // Validate time format HH:mm
      const timePattern = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timePattern.test(formData.startTime) || !timePattern.test(formData.endTime)) {
        toast({
          title: 'Error Occured',
          description: 'Time must be in HH:mm format',
          status: 'error',
          duration: 4000,
          isClosable: true,
          position: 'bottom-right'
        });
        setLoading(false);
        return;
      }
 
      // Validate startTime < endTime
      const [startH, startM] = formData.startTime.split(':').map(Number);
      const [endH, endM] = formData.endTime.split(':').map(Number);
      if (startH > endH || (startH === endH && startM >= endM)) {
        toast({
          title: 'Error Occured',
          description: 'Start time must be before end time',
          status: 'error',
          duration: 4000,
          isClosable: true,
          position: 'bottom-right'
        });
        setLoading(false);
        return;
      }

      // Validate that at least one day is selected
      if (formData.dayOfWeek.length === 0) {
        toast({
          title: 'Error Occured',
          description: 'Please select at least one day of the week',
          status: 'error',
          duration: 4000,
          isClosable: true,
          position: 'bottom-right'
        });
        setLoading(false);
        return;
      }

      // Validate that at least one subject is selected
      if (formData.subject.length === 0) {
        toast({
          title: 'Error Occured',
          description: 'Please select at least one subject',
          status: 'error',
          duration: 4000,
          isClosable: true,
          position: 'bottom-right'
        });
        setLoading(false);
        return;
      }

      if (timetableEntry) {
        const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/timetable/${timetableEntry._id}`, formData, config);
        if (onComplete) onComplete();
      } else {
        const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/timetable`, formData, config);
        if (onComplete) onComplete();
      }
      onClose();
    } catch (err) {
      console.error('Error saving timetable entry:', err.message)
      toast({
        title: 'Error Occured',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'bottom-right'
      })
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{timetableEntry ? 'Edit Timetable Entry' : 'Add Timetable Entry'}</ModalHeader>
        <ModalCloseButton />
            <ModalBody>
              <FormControl mb={4} isRequired>
                <FormLabel>Level</FormLabel>
                <Input
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  placeholder="e.g., Grade 1, Form 2"
                />
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Stream (Optional)</FormLabel>
                <Input
                  name="stream"
                  value={formData.stream}
                  onChange={handleChange}
                  placeholder="e.g., A, B, Science"
                />
              </FormControl>
              <VStack mb={4} spacing={2} alignItems="flex-start">
                <FormLabel>Days of Week</FormLabel>
                <CheckboxGroup>
                  {daysOfWeek.map((day) => (
                    <HStack key={day} mb={2}>
                      <Checkbox
                        id={`day-${day}`}
                        name="dayOfWeek"
                        value={day}
                        isChecked={formData.dayOfWeek.includes(day)}
                        onChange={() => handleDayOfWeekChange(day)}
                        colorScheme="teal"
                      />
                      <Text ml={2} fontSize="sm">
                        {day}
                      </Text>
                    </HStack>
                  ))}
                </CheckboxGroup>
              </VStack>
              <FormControl mb={4} isRequired>
                <FormLabel>Start Time</FormLabel>
                <Input
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  type="time"
                />
              </FormControl>
              <FormControl mb={4} isRequired>
                <FormLabel>End Time</FormLabel>
                <Input
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  type="time"
                />
              </FormControl>
              <FormControl mb={4} isRequired>
                <FormLabel>Subjects</FormLabel>
                <Select
                  isMulti
                  placeholder="Select subjects"
                  value={formData.subject}
                  onChange={handleSubjectChange}
                >
                  {user.subjects?.map(subject => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </Select>
              </FormControl>
              <FormControl mb={4}>
                <FormLabel>Teacher (Optional)</FormLabel>
                <Input
                  name="teacher"
                  value={formData.teacher}
                  onChange={handleChange}
                  placeholder="Teacher ID or Name"
                />
              </FormControl>
            </ModalBody>
        <ModalFooter>
          <Button colorScheme="blue" mr={3} onClick={handleSubmit} isLoading={loading}>
            {timetableEntry ? 'Update' : 'Add'}
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddEditTimetableModal;
