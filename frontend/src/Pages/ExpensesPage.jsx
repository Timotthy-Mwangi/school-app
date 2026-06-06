import React, { useState, useEffect } from 'react';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Box, Spinner, Button, useDisclosure, Text, useToast, Badge, Input, Select
} from '@chakra-ui/react';
import axios from 'axios';
import AddEditExpenseModal from '../components/miscellanious/AddEditExpenseModal';
import ExpenseDeleteConfirmModal from '../components/miscellanious/ExpenseDeleteConfirmModal';
import { useDispatch, useSelector } from 'react-redux';

const ExpensesPage = () => {
  const [loading, setLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();

  const user = useSelector(state => state.userAuth.userInfo);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };

        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/expenses`, config);
        setExpenses(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching expenses:', err.message);
        toast({
          title: 'Error Occured',
          description: err.response?.data?.message || err.message,
          status: 'error',
          duration: 4000,
          isClosable: true,
          position: 'bottom-right'
        });
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [user.token]);

  const handleAddEdit = (expense = null) => {
    setEditingExpense(expense);
    onOpen(); // Open modal for add/edit
  };

  const handleDeleteConfirmation = (expense) => {
    setDeletingExpense(expense);
    onDeleteOpen(); // Open the delete confirmation modal
  };

  // Determine permissions
  const canAddExpenses = user.role === 'Accountant' || user.role === 'Admin';
  const canApprove = user.role === 'Admin' || user.role === 'Director/Principle';
  const canReject = user.role === 'Admin' || user.role === 'Director/Principle';
  const canDelete = user.role === 'Admin';

  const toast = useToast();

  return (
    <Box p={2} justifyContent='center'>
      <Text fontSize="3xl" fontWeight="semibold" textAlign="center" mb={6}>
        Expenses Management
      </Text>
      <Box textAlign="center" mb={6}>
        {canAddExpenses && (
          <Button colorScheme="teal" onClick={() => handleAddEdit(null)}>
            Add Expense
          </Button>
        )}
      </Box>

      {loading ? (
        <Box mt={4} display='flex' justifyContent='center'>
          <Spinner size="xl" />
        </Box>
      ) : (
        <Table variant="simple" colorScheme="cyan" border="2px" borderColor="cyan.500"  mx="auto" width='700px'>
          <Thead bg="cyan.500">
            <Tr>
              <Th>Expense Title</Th>
              <Th>Description</Th>
              <Th>Amount</Th>
              <Th>Expense Date</Th>
              <Th>Category</Th>
              <Th>Status</Th>
              {(canAddExpenses || canApprove || canReject || canDelete) && <Th>Actions</Th>}
            </Tr>
          </Thead>
          <Tbody>
            {expenses.map(expense => (
              <Tr key={expense._id}>
                <Td>{expense.expenseTitle}</Td>
                <Td>{expense.description || '-'}</Td>
                <Td>₹{expense.amount}</Td>
                <Td>
                  {new Date(expense.expenseDate).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}
                </Td>
                <Td>{expense.category || '-'}</Td>
                <Td>
                  <Badge 
                    colorScheme={
                      expense.status === 'approved' ? 'green' : 
                      expense.status === 'pending' ? 'yellow' : 'red'
                    }
                  >
                    {expense.status}
                  </Badge>
                </Td>
                <Td>
                  {canAddExpenses && expense.status === 'pending' && expense.requestedBy._id === user._id && (
                    <>
                      <Button colorScheme="blue" size="sm" mr={2} onClick={() => handleAddEdit(expense)}>
                        Edit
                      </Button>
                    </>
                  )}
                  {canApprove && expense.status === 'pending' && (
                    <Button 
                      colorScheme="green" 
                      size="sm" 
                      mr={1}
                      onClick={() => {
                        approveExpense(expense._id);
                      }}
                    >
                      Approve
                    </Button>
                  )}
                  {canReject && expense.status === 'pending' && (
                    <Button 
                      colorScheme="red" 
                      size="sm" 
                      mr={1}
                      onClick={() => {
                        rejectExpense(expense._id);
                      }}
                    >
                      Reject
                    </Button>
                  )}
                  {canDelete && (
                    <Button colorScheme="red" size="sm" ml={2} onClick={() => handleDeleteConfirmation(expense)}>
                      Delete
                    </Button>
                  )}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}

      {/* Modal for Add/Edit */}
      {isOpen && (
        <AddEditExpenseModal
          isOpen={isOpen}
          onClose={onClose}
          expense={editingExpense}
        />
      )}

      {/* Modal for Delete Confirmation */}
      {isDeleteOpen && (
        <ExpenseDeleteConfirmModal
          isOpen={isDeleteOpen}
          onClose={onDeleteClose}
          expense={deletingExpense}
        />
      )}
    </Box>
  );
};

// Approve and reject functions
const approveExpense = async (id) => {
  try {
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    await axios.put(
      `${import.meta.env.VITE_BACKEND_URL}/api/expenses/${id}/approve`,
      {},
      config
    );
    toast({ title: 'Success', description: 'Expense approved', status: 'success', duration: 3000 });
    // Refetch
    fetchExpenses();
  } catch (err) {
    toast({
      title: 'Error',
      description: err.response?.data?.message || err.message,
      status: 'error',
      duration: 4000
    });
  }
};

const rejectExpense = async (id) => {
  try {
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    await axios.put(
      `${import.meta.env.VITE_BACKEND_URL}/api/expenses/${id}/reject`,
      {},
      config
    );
    toast({ title: 'Success', description: 'Expense rejected', status: 'success', duration: 3000 });
    // Refetch
    fetchExpenses();
  } catch (err) {
    toast({
      title: 'Error',
      description: err.response?.data?.message || err.message,
      status: 'error',
      duration: 4000
    });
  }
};

export default ExpensesPage;
