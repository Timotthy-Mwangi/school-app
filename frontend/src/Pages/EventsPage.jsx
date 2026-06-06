import React, { useState, useEffect } from 'react';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Box, Spinner, Button, useDisclosure, Text, useToast, Badge, Input, Select
} from '@chakra-ui/react';
import axios from 'axios';
import AddEditEventModal from '../components/miscellanious/AddEditEventModal';
import EventDeleteConfirmModal from '../components/miscellanious/EventDeleteConfirmModal';
import { useDispatch, useSelector } from 'react-redux';

const EventsPage = () => {
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();

  const user = useSelector(state => state.userAuth.userInfo);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };

        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/events`, config);
        setEvents(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching events:', err.message);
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

    fetchEvents();
  }, [user.token]);

  const handleAddEdit = (event = null) => {
    setEditingEvent(event);
    onOpen(); // Open modal for add/edit
  };

  const handleDeleteConfirmation = (event) => {
    setDeletingEvent(event);
    onDeleteOpen(); // Open the delete confirmation modal
  };

  // Determine permissions
  const isEventManager = ['Admin', 'Secretary', 'Director/Principle'].includes(user.role);
  const isAdmin = user.role === 'Admin';

  const toast = useToast();

  return (
    <Box p={2} justifyContent='center'>
      <Text fontSize="3xl" fontWeight="semibold" textAlign="center" mb={6}>
        Events Management
      </Text>
      <Box textAlign="center" mb={6}>
        {isEventManager && (
          <Button colorScheme="teal" onClick={() => handleAddEdit(null)}>
            Add Event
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
              <Th>Title</Th>
              <Th>Description</Th>
              <Th>Event Date</Th>
              <Th>Location</Th>
              <Th>Organizer</Th>
              <Th>Status</Th>
              {(isEventManager || isAdmin) && <Th>Actions</Th>}
            </Tr>
          </Thead>
          <Tbody>
            {events.map(event => (
              <Tr key={event._id}>
                <Td>{event.title}</Td>
                <Td>{event.description || '-'}</Td>
                <Td>
                  {new Date(event.eventDate).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}
                </Td>
                <Td>{event.location || '-'}</Td>
                <Td>{event.organizer || '-'}</Td>
                <Td>
                  <Badge 
                    colorScheme={
                      event.status === 'scheduled' ? 'blue' : 
                      event.status === 'cancelled' ? 'red' : 'green'
                    }
                  >
                    {event.status}
                  </Badge>
                </Td>
                <Td>
                  {isEventManager && event.status === 'scheduled' && (
                    <Button 
                      colorScheme="red" 
                      size="sm" 
                      mr={1}
                      onClick={() => {
                        cancelEvent(event._id);
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                  {isEventManager && (
                    <Button colorScheme="blue" size="sm" mr={2} onClick={() => handleAddEdit(event)}>
                      Edit
                    </Button>
                  )}
                  {isAdmin && (
                    <Button colorScheme="red" size="sm" ml={2} onClick={() => handleDeleteConfirmation(event)}>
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
        <AddEditEventModal
          isOpen={isOpen}
          onClose={onClose}
          event={editingEvent}
        />
      )}

      {/* Modal for Delete Confirmation */}
      {isDeleteOpen && (
        <EventDeleteConfirmModal
          isOpen={isDeleteOpen}
          onClose={onDeleteClose}
          event={deletingEvent}
        />
      )}
    </Box>
  );
};

// Cancel event function
const cancelEvent = async (id) => {
  try {
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    await axios.put(
      `${import.meta.env.VITE_BACKEND_URL}/api/events/${id}/cancel`,
      {},
      config
    );
    toast({ title: 'Success', description: 'Event cancelled', status: 'success', duration: 3000 });
    // Refetch
    fetchEvents();
  } catch (err) {
    toast({
      title: 'Error',
      description: err.response?.data?.message || err.message,
      status: 'error',
      duration: 4000
    });
  }
};

export default EventsPage;
