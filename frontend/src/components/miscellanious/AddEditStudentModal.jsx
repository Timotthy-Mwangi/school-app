import React, { useState, useEffect } from 'react';
import { Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton, Button, Input, FormControl, FormLabel, useToast, SimpleGrid } from '@chakra-ui/react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { addStudent, updateStudent } from '../../redux/features/studentSlice';

const AddEditStudentModal = ({ isOpen, onClose, student, allLevels = [], allStreams = [] }) => {
  const defaultFormData = {
    studentID: '',
    name: '',
    email: '',
    phoneNumber: '',
    address: '',
    class: '',
    division: '',
    guardianName: '',
    guardianNumber: ''
  };

  const [formData, setFormData] = useState(student || defaultFormData);
  const [loading, setLoading] = useState(false);
  const user = useSelector((state) => state.userAuth.userInfo);
  const dispatch = useDispatch();
  const toast = useToast();

  useEffect(() => {
    if (student) {
      setFormData({
        ...defaultFormData,
        ...student,
      });
    }
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      // Normalize enrollment data
      const normalizedLevel = (formData.class || '').trim();
      const normalizedStream = (formData.division || '').trim();
      const validate = normalizedLevel !== '' && normalizedStream !== '';

      let payload = {
        ...formData,
        class: normalizedLevel,
        division: normalizedStream,
      };

      if (validate) {
        const enrollmentId = `${normalizedLevel} - ${normalizedStream}`;
        const [levelPart, ...streamParts] = enrollmentId.split(' - ');
        const streamPart = streamParts.join(' - ');

        payload = {
          ...payload,
          enrollmentId,
          level: levelPart,
          stream: streamPart,
        };
      }

      if (student) {
        const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/students/${student._id}`, payload, config);
        dispatch(updateStudent(response.data));
      } else {
        const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/students`, payload, config);
        dispatch(addStudent(response.data));
      }

      onClose();
    } catch (err) {
      console.error('Error saving student:', err.response);
      toast({
        title: 'Error Occured',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'bottom-right',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{student ? 'Edit Student' : 'Add New Student'}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <FormControl mb={4} isRequired>
              <FormLabel>Student ID</FormLabel>
              <Input type="string" name="studentID" value={formData.studentID} disabled={student} onChange={handleChange} />
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Name</FormLabel>
              <Input name="name" value={formData.name} onChange={handleChange} />
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Email</FormLabel>
              <Input name="email" type="email" value={formData.email} onChange={handleChange} />
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Phone Number</FormLabel>
              <Input type="number" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} />
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Address</FormLabel>
              <Input name="address" value={formData.address} onChange={handleChange} />
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Level</FormLabel>
              <Input name="class" value={formData.class} onChange={handleChange} list="level-suggestions" placeholder="e.g. Playgroup, PP1, Grade 1" />
              <datalist id="level-suggestions">
                {allLevels.map((level) => (
                  <option key={level} value={level} />
                ))}
              </datalist>
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Stream</FormLabel>
              <Input name="division" value={formData.division} onChange={handleChange} list="stream-suggestions" placeholder="e.g. A, B, South, North" />
              <datalist id="stream-suggestions">
                {allStreams.map((stream) => (
                  <option key={stream} value={stream} />
                ))}
              </datalist>
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Guardian Name</FormLabel>
              <Input name="guardianName" value={formData.guardianName} onChange={handleChange} />
            </FormControl>
            <FormControl mb={4} isRequired>
              <FormLabel>Guardian Number</FormLabel>
              <Input type="number" name="guardianNumber" value={formData.guardianNumber} onChange={handleChange} />
            </FormControl>
          </SimpleGrid>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="blue" mr={3} onClick={handleSubmit} isLoading={loading}>
            {student ? 'Update' : 'Add'}
          </Button>
          <Button onClick={onClose}>Cancel</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddEditStudentModal;
