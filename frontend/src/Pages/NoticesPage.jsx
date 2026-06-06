import React, { useState, useEffect } from 'react';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Button, Spinner, Box, useToast, Text,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalCloseButton,
  FormControl, FormLabel, Input, Textarea, Select, useDisclosure,
  Badge
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSelector } from 'react-redux';

const MotionBox = motion.create(Box);
const MotionTr = motion.create(Tr);

const NoticesPage = () => {
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  const [newNotice, setNewNotice] = useState({
    title: '',
    content: '',
    category: 'general',
    targetAudience: ['all'],
    targetClasses: []
  });

  const user = useSelector(state => state.userAuth.userInfo);
  const canCreate = ['Secretary', 'Admin'].includes(user.role);
  const canApprove = ['Admin', 'Director/Principle'].includes(user.role);

  useEffect(() => {
    fetchNotices();
  }, [user]);

  const fetchNotices = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/notices`,
        config
      );
      setNotices(response.data);
      setLoading(false);
    } catch (err) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'bottom-right'
      });
      setLoading(false);
    }
  };

  const handleSubmitNotice = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/notices`,
        newNotice,
        config
      );
      
      toast({ title: 'Success', description: 'Notice submitted for approval', status: 'success', duration: 3000 });
      onClose();
      fetchNotices();
    } catch (err) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000
      });
    }
  };

  const handleApprove = async (noticeId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/notices/${noticeId}/approve`,
        {},
        config
      );
      toast({ title: 'Success', description: 'Notice approved', status: 'success', duration: 3000 });
      fetchNotices();
    } catch (err) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000
      });
    }
  };

  return (
    <MotionBox 
      p={4}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Text fontSize="3xl" fontWeight="semibold" mb={4}>
        Notices & Announcements
      </Text>

      {canCreate && (
        <Box mb={4}>
          <Button colorScheme="teal" onClick={onOpen}>
            Create New Notice
          </Button>
        </Box>
      )}

      {loading ? (
        <Box display='flex' justifyContent='center'>
          <Spinner size="xl" />
        </Box>
      ) : (
        <Box borderWidth="1px" borderRadius="lg" overflow="hidden">
          <Table variant="simple">
            <Thead bg="teal.500">
              <Tr>
                <Th>Title</Th>
                <Th>Category</Th>
                <Th>Created By</Th>
                <Th>Status</Th>
                <Th>Created At</Th>
                {canApprove && <Th>Actions</Th>}
              </Tr>
            </Thead>
            <Tbody>
              <AnimatePresence>
                {notices.map((notice, index) => (
                  <MotionTr 
                    key={notice._id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Td>{notice.title}</Td>
                    <Td>
                      <Badge colorScheme={notice.category === 'urgent' ? 'red' : 'blue'}>
                        {notice.category}
                      </Badge>
                    </Td>
                    <Td>{notice.createdBy?.name}</Td>
                    <Td>
                      <Badge 
                        colorScheme={
                          notice.status === 'approved' ? 'green' : 
                          notice.status === 'pending' ? 'yellow' : 'gray'
                        }
                      >
                        {notice.status}
                      </Badge>
                    </Td>
                    <Td>{new Date(notice.createdAt).toLocaleDateString()}</Td>
                    {canApprove && notice.status === 'pending' && (
                      <Td>
                        <Button 
                          size="sm" 
                          colorScheme="green"
                          onClick={() => handleApprove(notice._id)}
                        >
                          Approve
                        </Button>
                      </Td>
                    )}
                    {canApprove && notice.status === 'approved' && <Td>-</Td>}
                  </MotionTr>
                ))}
              </AnimatePresence>
            </Tbody>
          </Table>
        </Box>
      )}

      <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create New Notice</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb={3}>
              <FormLabel>Title</FormLabel>
              <Input 
                value={newNotice.title}
                onChange={(e) => setNewNotice({...newNotice, title: e.target.value})}
                placeholder="Notice title"
              />
            </FormControl>
            <FormControl mb={3}>
              <FormLabel>Content</FormLabel>
              <Textarea 
                value={newNotice.content}
                onChange={(e) => setNewNotice({...newNotice, content: e.target.value})}
                placeholder="Notice content"
                rows={4}
              />
            </FormControl>
            <FormControl mb={3}>
              <FormLabel>Category</FormLabel>
              <Select 
                value={newNotice.category}
                onChange={(e) => setNewNotice({...newNotice, category: e.target.value})}
              >
                <option value="general">General</option>
                <option value="exam">Exam</option>
                <option value="event">Event</option>
                <option value="holiday">Holiday</option>
                <option value="urgent">Urgent</option>
              </Select>
            </FormControl>
            <Button colorScheme="teal" onClick={handleSubmitNotice} w="100%">
              Submit Notice
            </Button>
          </ModalBody>
        </ModalContent>
      </Modal>
    </MotionBox>
  );
};

export default NoticesPage;