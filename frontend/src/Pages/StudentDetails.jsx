import React, { useState, useEffect } from 'react';
import { Table, Thead, Tbody, Tr, Th, Td, Button, Spinner, Box, useDisclosure, Text, useToast, useColorModeValue } from '@chakra-ui/react';
import axios from 'axios';
import AddEditStudentModal from '../components/miscellanious/AddEditStudentModal';
import StudentDeleteConfirmModal from '../components/miscellanious/StudentDeleteConfirmModal';
import { useDispatch, useSelector } from 'react-redux';
import { setStudents } from '../redux/features/studentSlice'
import { motion, AnimatePresence } from 'framer-motion';

const MotionBox = motion.create(Box);
const MotionTr = motion.create(Tr);
const MotionButton = motion.create(Button);

const StudentDetails = () => {
  const [loading, setLoading] = useState(true);
  const [editingStudent, setEditingStudent] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const [studentToDelete, setStudentToDelete] = useState(null);
  
  const user = useSelector(state => state.userAuth.userInfo)
  const students = useSelector(state => state.students.students)
  const dispatch = useDispatch()
  const toast = useToast()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };

        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/students`, config);
        dispatch(setStudents(response.data))
        setLoading(false);
      } catch (err) {
        console.log({ error: err.message })
        toast({
          title: 'Error Occured',
          description: err.response?.data?.message || err.message,
          status: 'error',
          duration: 4000,
          isClosable: true,
          position: 'bottom-right'
        })
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleAddEdit = (student) => {
    setEditingStudent(student);
    onOpen();
  };

  const handleDeleteConfirmation = (student) => {
    setStudentToDelete(student);
    onDeleteOpen();
  };

  const cardBg = useColorModeValue('white', 'gray.800');

  return (
    <MotionBox 
      p={2}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Text fontSize="3xl" fontWeight="semibold" textAlign="center" mb={4}>
        Student Details
      </Text>
      <MotionButton
        isDisabled={['Librarian'].includes(user.role)}
        colorScheme="teal"
        mb={4}
        onClick={() => handleAddEdit(null)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Add Student
      </MotionButton>

      {loading ? (
        <Box mt={4} display='flex' justifyContent='center'>
          <Spinner size="xl" />
        </Box>
      ) : (
        <Table variant="simple" colorScheme="cyan" border="2px" borderColor="cyan.500" mx="auto">
          <Thead bg="cyan.500">
            <Tr>
              <Th>Student ID</Th>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Phone Number</Th>
              <Th>Address</Th>
               <Th>Level</Th>
               <Th>Stream</Th>
              <Th>Guardian Name</Th>
              <Th>Guardian Number</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            <AnimatePresence>
              {students.map((student, index) => (
                <MotionTr 
                  key={student._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Td>{student.studentID}</Td>
                  <Td>{student.name}</Td>
                  <Td>{student.email}</Td>
                  <Td>{student.phoneNumber}</Td>
                  <Td>{student.address}</Td>
                  <Td>{student.class}</Td>
                  <Td>{student.division}</Td>
                  <Td>{student.guardianName}</Td>
                  <Td>{student.guardianNumber}</Td>
                  <Td>
                    <MotionButton
                      isDisabled={['Librarian'].includes(user.role)}
                      colorScheme="blue"
                      size="sm"
                      onClick={() => handleAddEdit(student)}
                      mr={2}
                      whileHover={{ scale: 1.05 }}
                    >
                      Edit
                    </MotionButton>
                    {user.role === 'Admin' && (
                      <MotionButton 
                        colorScheme="red"
                        size="sm"
                        onClick={() => handleDeleteConfirmation(student)}
                        whileHover={{ scale: 1.05 }}
                      >
                        Delete
                      </MotionButton>
                    )}
                  </Td>
                </MotionTr>
              ))}
            </AnimatePresence>
          </Tbody>
        </Table>
      )}

      {/* Modal for Add/Edit */}
      {isOpen && (
        <AddEditStudentModal
          isOpen={isOpen}
          onClose={onClose}
          student={editingStudent}
        />
      )}

      {/* Modal for Delete Confirmation */}
      {isDeleteOpen && (
        <StudentDeleteConfirmModal
          isOpen={isDeleteOpen}
          onClose={onDeleteClose}
          student={studentToDelete}
        />
      )}
    </MotionBox>
  );
};

export default StudentDetails;