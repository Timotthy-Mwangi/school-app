import React, { useState, useEffect } from 'react';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Box, Spinner, Button, useDisclosure, Text, useToast, Badge
} from '@chakra-ui/react';
import axios from 'axios';
import AddEditFeeModal from '../components/miscellanious/AddEditFeeModal';
import FeeDeleteConfirmModal from '../components/miscellanious/FeeDeleteConfirmModal';
import { useDispatch, useSelector } from 'react-redux';
import { setFees } from '../redux/features/feesSlice';
import { motion, AnimatePresence } from 'framer-motion';

const MotionBox = motion.create(Box);
const MotionTr = motion.create(Tr);

const FeeDetails = () => {
  const [loading, setLoading] = useState(true);
  const [editingFee, setEditingFee] = useState(null);
  const [deletingFee, setDeletingFee] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();

  const user = useSelector(state => state.userAuth.userInfo)
  const feesRecords = useSelector(state => state.fees.feesRecords)
  const dispatch = useDispatch()
  const toast = useToast()

  useEffect(() => {
    fetchFeeRemarks();
  }, [user.token]);

  const fetchFeeRemarks = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      }
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/fees`, config);
      dispatch(setFees(response.data))
      setLoading(false);
    } catch (err) {
      console.error('Error fetching fee remarks:', err)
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

  const handleApprove = async (feeId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/fees/${feeId}/approve`,
        {},
        config
      );
      toast({ title: 'Success', description: 'Fee approved', status: 'success', duration: 3000 });
      fetchFeeRemarks();
    } catch (err) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000
      });
    }
  };

  const handleAddEdit = (fee = null) => {
    setEditingFee(fee);
    onOpen();
  };

  const handleDelete = (fee) => {
    setDeletingFee(fee);
    onDeleteOpen();
  };

  const canAddFees = user.role === 'Accountant' || user.role === 'Admin';
  const canApprove = user.role === 'Admin' || user.role === 'Director/Principle';

  return (
    <MotionBox 
      p={2}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Text fontSize="3xl" fontWeight="semibold" textAlign="center" mb={4}>
        Fee Details
      </Text>
      <Text fontSize="lg" mb={2}>
        {user.role} - {canAddFees ? 'Can submit fees for approval' : 'View only'}
      </Text>
      
      {canAddFees && (
        <Button colorScheme="teal" mb={4} onClick={() => handleAddEdit(null)}>
          Submit Fee Record
        </Button>
      )}

      {loading ? (
        <Box mt={4} display='flex' justifyContent='center'>
          <Spinner size="xl" />
        </Box>
      ) : (
        <Table variant="simple" colorScheme="cyan" border="2px" borderColor="cyan.500" mx="auto">
          <Thead bg="cyan.500">
            <Tr>
              <Th>Student ID</Th>
              <Th>Fee Type</Th>
              <Th>Amount</Th>
              <Th>Payment Date</Th>
              <Th>Payment Status</Th>
              <Th>Record Status</Th>
              {(canAddFees || canApprove) && <Th>Actions</Th>}
            </Tr>
          </Thead>
          <Tbody>
            <AnimatePresence>
              {feesRecords.map((remark, index) => (
                <MotionTr 
                  key={remark._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Td>{remark.studentID}</Td>
                  <Td>{remark.feeType}</Td>
                  <Td>₹{remark.amount}</Td>
                  <Td>
                    {new Date(remark.paymentDate).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </Td>
                  <Td>{remark.paymentStatus}</Td>
                  <Td>
                    <Badge 
                      colorScheme={
                        remark.status === 'approved' ? 'green' : 
                        remark.status === 'pending' ? 'yellow' : 'gray'
                      }
                    >
                      {remark.status}
                    </Badge>
                  </Td>
                  {(canAddFees || canApprove) && (
                    <Td>
                      {user.role === 'Accountant' && remark.status === 'pending' && (
                        <>
                          <Button colorScheme="blue" size="sm" mr={2} onClick={() => handleAddEdit(remark)}>
                            Edit
                          </Button>
                        </>
                      )}
                      {canApprove && remark.status === 'pending' && (
                        <Button 
                          colorScheme="green" 
                          size="sm" 
                          mr={2}
                          onClick={() => handleApprove(remark._id)}
                        >
                          Approve
                        </Button>
                      )}
                      {user.role === 'Admin' && (
                        <Button colorScheme="red" size="sm" onClick={() => handleDelete(remark)}>
                          Delete
                        </Button>
                      )}
                    </Td>
                  )}
                </MotionTr>
              ))}
            </AnimatePresence>
          </Tbody>
        </Table>
      )}

      {canAddFees && (
        <AddEditFeeModal
          isOpen={isOpen}
          onClose={onClose}
          fee={editingFee}
        />
      )}

      {user.role === 'Admin' && (
        <FeeDeleteConfirmModal
          isOpen={isDeleteOpen}
          onClose={onDeleteClose}
          fee={deletingFee}
        />
      )}
    </MotionBox>
  );
};

export default FeeDetails;