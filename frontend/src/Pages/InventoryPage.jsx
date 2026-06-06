import React, { useState, useEffect } from 'react';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Box, Spinner, Button, useDisclosure, Text, useToast, Badge, Input, Select
} from '@chakra-ui/react';
import axios from 'axios';
import AddEditInventoryModal from '../components/miscellanious/AddEditInventoryModal';
import InventoryDeleteConfirmModal from '../components/miscellanious/InventoryDeleteConfirmModal';
import { useDispatch, useSelector } from 'react-redux';

const InventoryPage = () => {
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();

  const user = useSelector(state => state.userAuth.userInfo);
  const inventoryItems = useSelector(state => state.inventory ? state.inventory.inventoryList : []); // We'll need to create inventorySlice
  const dispatch = useDispatch();
  const toast = useToast();

  // We'll need to fetch inventory items and set them in redux.
  // For now, we'll simulate with useEffect and a local state, but ideally we'd use redux.
  // Since we haven't created inventorySlice, we'll use local state for now and later connect to redux.
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };

        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/inventory`, config);
        setItems(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching inventory:', err.message);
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

    fetchInventory();
  }, [user.token]);

  const handleAddEdit = (item = null) => {
    setEditingItem(item);
    onOpen(); // Open modal for add/edit
  };

  const handleDeleteConfirmation = (item) => {
    setDeletingItem(item);
    onDeleteOpen(); // Open the delete confirmation modal
  };

  // Determine permissions
  const canAddItems = user.role === 'Accountant' || user.role === 'Admin';
  const canApprove = user.role === 'Admin' || user.role === 'Director/Principle';
  const canReject = user.role === 'Admin' || user.role === 'Director/Principle';
  const canDelete = user.role === 'Admin';

  return (
    <Box p={2} justifyContent='center'>
      <Text fontSize="3xl" fontWeight="semibold" textAlign="center" mb={6}>
        Inventory Management
      </Text>
      <Box textAlign="center" mb={6}>
        {canAddItems && (
          <Button colorScheme="teal" onClick={() => handleAddEdit(null)}>
            Add Inventory Item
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
              <Th>Item Name</Th>
              <Th>Description</Th>
              <Th>Quantity</Th>
              <Th>Unit</Th>
              <Th>Category</Th>
              <Th>Status</Th>
              {(canAddItems || canApprove || canReject || canDelete) && <Th>Actions</Th>}
            </Tr>
          </Thead>
          <Tbody>
            {items.map(item => (
              <Tr key={item._id}>
                <Td>{item.itemName}</Td>
                <Td>{item.description || '-'}</Td>
                <Td>{item.quantity}</Td>
                <Td>{item.unit}</Td>
                <Td>{item.category || '-'}</Td>
                <Td>
                  <Badge 
                    colorScheme={
                      item.status === 'approved' ? 'green' : 
                      item.status === 'pending' ? 'yellow' : 'red'
                    }
                  >
                    {item.status}
                  </Badge>
                </Td>
                <Td>
                  {canAddItems && item.status === 'pending' && item.requestedBy._id === user._id && (
                    <>
                      <Button colorScheme="blue" size="sm" mr={2} onClick={() => handleAddEdit(item)}>
                        Edit
                      </Button>
                    </>
                  )}
                  {canApprove && item.status === 'pending' && (
                    <Button 
                      colorScheme="green" 
                      size="sm" 
                      mr={1}
                      onClick={() => {
                        // We need to call the approve endpoint
                        approveItem(item._id);
                      }}
                    >
                      Approve
                    </Button>
                  )}
                  {canReject && item.status === 'pending' && (
                    <Button 
                      colorScheme="red" 
                      size="sm" 
                      mr={1}
                      onClick={() => {
                        // We need to call the reject endpoint
                        rejectItem(item._id);
                      }}
                    >
                      Reject
                    </Button>
                  )}
                  {canDelete && (
                    <Button colorScheme="red" size="sm" ml={2} onClick={() => handleDeleteConfirmation(item)}>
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
        <AddEditInventoryModal
          isOpen={isOpen}
          onClose={onClose}
          inventoryItem={editingItem}
        />
      )}

      {/* Modal for Delete Confirmation */}
      {isDeleteOpen && (
        <InventoryDeleteConfirmModal
          isOpen={isDeleteOpen}
          onClose={onDeleteClose}
          inventoryItem={deletingItem}
        />
      )}
    </Box>
  );
};

// We'll need to implement the approveItem and rejectItem functions
// For now, we'll leave them as placeholders and the user can implement the API calls.
// Alternatively, we can create the API calls here.

const approveItem = async (id) => {
  try {
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    await axios.put(
      `${import.meta.env.VITE_BACKEND_URL}/api/inventory/${id}/approve`,
      {},
      config
    );
    toast({ title: 'Success', description: 'Inventory item approved', status: 'success', duration: 3000 });
    // Refetch
    fetchInventory();
  } catch (err) {
    toast({
      title: 'Error',
      description: err.response?.data?.message || err.message,
      status: 'error',
      duration: 4000
    });
  }
};

const rejectItem = async (id) => {
  try {
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    await axios.put(
      `${import.meta.env.VITE_BACKEND_URL}/api/inventory/${id}/reject`,
      {},
      config
    );
    toast({ title: 'Success', description: 'Inventory item rejected', status: 'success', duration: 3000 });
    // Refetch
    fetchInventory();
  } catch (err) {
    toast({
      title: 'Error',
      description: err.response?.data?.message || err.message,
      status: 'error',
      duration: 4000
    });
  }
};

export default InventoryPage;
