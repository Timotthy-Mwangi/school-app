import React, { useState, useEffect } from 'react';
import { 
  Box, Text, Button, Input, Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton,
  useDisclosure, useToast, Table, Thead, Tbody, Tr, Th, Td, Badge, HStack, VStack, IconButton,
  useColorModeValue
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { AddIcon, EditIcon, DeleteIcon, ChevronRightIcon } from '@chakra-ui/icons';
import { Link } from 'react-router-dom';

const MotionTr = motion.create(Tr);
const MotionBox = motion.create(Box);

const STREAMS_KEY = 'school_streams';

const getStoredStreams = () => {
  try {
    const raw = localStorage.getItem(STREAMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveStreams = (streams) => {
  localStorage.setItem(STREAMS_KEY, JSON.stringify(streams));
};

const StreamsPage = () => {
  const [streams, setStreams] = useState([]);
  const [editingStream, setEditingStream] = useState(null);
  const [formData, setFormData] = useState({ name: '', code: '', description: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [streamToDelete, setStreamToDelete] = useState(null);

  const toast = useToast();
  const { onOpen: onProfileOpen, onClose: onProfileClose } = useDisclosure();

  useEffect(() => {
    setStreams(getStoredStreams());
  }, []);

  const openAddModal = () => {
    setEditingStream(null);
    setFormData({ name: '', code: '', description: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (stream) => {
    setEditingStream(stream);
    setFormData({ name: stream.name, code: stream.code, description: stream.description || '' });
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast({ title: 'Name is required', status: 'warning', duration: 3000 });
      return;
    }
    if (!formData.code.trim()) {
      toast({ title: 'Code is required', status: 'warning', duration: 3000 });
      return;
    }

    let updated;
    if (editingStream) {
      updated = streams.map(s => s._id === editingStream._id ? { ...s, ...formData } : s);
      toast({ title: 'Stream updated', status: 'success', duration: 3000 });
    } else {
      const newStream = {
        _id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString(),
      };
      updated = [...streams, newStream];
      toast({ title: 'Stream added', status: 'success', duration: 3000 });
    }

    setStreams(updated);
    saveStreams(updated);
    setIsModalOpen(false);
  };

  const confirmDelete = (stream) => {
    setStreamToDelete(stream);
    setIsDeleteOpen(true);
  };

  const handleDelete = () => {
    if (!streamToDelete) return;
    const updated = streams.filter(s => s._id !== streamToDelete._id);
    setStreams(updated);
    saveStreams(updated);
    setIsDeleteOpen(false);
    setStreamToDelete(null);
    toast({ title: 'Stream deleted', status: 'success', duration: 3000 });
  };

  return (
    <MotionBox
      p={{ base: 4, md: 6 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <HStack justify="space-between" mb={6}>
        <Box>
          <Text fontSize="3xl" fontWeight="bold" color="gray.800">
            Stream Manager
          </Text>
          <Text fontSize="md" color="gray.500">
            Manage levels and streams for the school
          </Text>
        </Box>
        <Button
          colorScheme="blue"
          leftIcon={<AddIcon />}
          onClick={openAddModal}
          _hover={{ transform: 'translateY(-1px)', boxShadow: 'md' }}
          transition="all 0.2s"
        >
          Add Stream
        </Button>
      </HStack>

      {streams.length === 0 ? (
        <Box textAlign="center" py={10} bg="white" borderRadius="lg" boxShadow="sm">
          <Text fontSize="lg" color="gray.500">
            No streams configured yet.
          </Text>
          <Button mt={4} colorScheme="blue" onClick={openAddModal}>
            Create your first stream
          </Button>
        </Box>
      ) : (
        <Box bg="white" borderRadius="lg" boxShadow="sm" overflow="hidden">
          <Table variant="simple">
            <Thead bg="blue.500">
              <Tr>
                <Th color="white">Name</Th>
                <Th color="white">Code</Th>
                <Th color="white">Description</Th>
                <Th color="white">Created</Th>
                <Th color="white">Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              <AnimatePresence>
                {streams.map((stream, index) => (
                  <MotionTr
                    key={stream._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    _hover={{ bg: 'gray.50' }}
                  >
                    <Td fontWeight="semibold">{stream.name}</Td>
                    <Td>
                      <Badge colorScheme="blue" variant="subtle">
                        {stream.code}
                      </Badge>
                    </Td>
                    <Td color="gray.600">{stream.description || '-'}</Td>
                    <Td color="gray.500">
                      {stream.createdAt ? new Date(stream.createdAt).toLocaleDateString() : '-'}
                    </Td>
                    <Td>
                      <HStack spacing={2}>
                        <IconButton
                          icon={<EditIcon />}
                          size="sm"
                          colorScheme="blue"
                          variant="ghost"
                          aria-label="Edit"
                          onClick={() => openEditModal(stream)}
                        />
                        <IconButton
                          icon={<DeleteIcon />}
                          size="sm"
                          colorScheme="red"
                          variant="ghost"
                          aria-label="Delete"
                          onClick={() => confirmDelete(stream)}
                        />
                      </HStack>
                    </Td>
                  </MotionTr>
                ))}
              </AnimatePresence>
            </Tbody>
          </Table>
        </Box>
      )}

      {/* Add / Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} isCentered size="md">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editingStream ? 'Edit Stream' : 'Add New Stream'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <Box w="full">
                <Text mb={2} fontWeight="semibold" fontSize="sm" color="gray.700">
                  Stream Name
                </Text>
                <Input
                  placeholder="e.g., Grade 1, Form 2, PP1"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </Box>
              <Box w="full">
                <Text mb={2} fontWeight="semibold" fontSize="sm" color="gray.700">
                  Code
                </Text>
                <Input
                  placeholder="e.g., G1, F2, PP1"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </Box>
              <Box w="full">
                <Text mb={2} fontWeight="semibold" fontSize="sm" color="gray.700">
                  Description
                </Text>
                <Input
                  placeholder="Optional description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </Box>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" mr={3} onClick={handleSubmit}>
              {editingStream ? 'Update' : 'Add'}
            </Button>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} isCentered size="sm">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Delete Stream</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              Are you sure you want to delete <strong>{streamToDelete?.name}</strong>? This action cannot be undone.
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="red" mr={3} onClick={handleDelete}>
              Delete
            </Button>
            <Button onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </MotionBox>
  );
};

export default StreamsPage;
