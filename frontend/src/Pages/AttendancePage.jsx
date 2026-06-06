import React, { useState, useEffect } from 'react';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Spinner, Box, Text,
  FormControl, FormLabel, Select, Input, Grid, GridItem, useToast
} from '@chakra-ui/react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

const MotionBox = motion.create(Box);
const MotionTr = motion.create(Tr);

const AttendancePage = () => {
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterLevel, setFilterLevel] = useState('');
  const toast = useToast();

  const user = useSelector(state => state.userAuth.userInfo);

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate]);

  const fetchAttendance = async () => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` },
      };

      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/attendance/date/${selectedDate}`,
        config
      );
      setAttendance(response.data);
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

  return (
    <MotionBox 
      p={4}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Text fontSize="3xl" fontWeight="semibold" mb={4}>
        Attendance Management
      </Text>

      <Box mb={4} p={4} borderWidth="1px" borderRadius="lg">
        <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={4}>
          <GridItem>
            <FormControl>
              <FormLabel>Select Date</FormLabel>
              <Input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </FormControl>
          </GridItem>
          <GridItem>
            <FormControl>
              <FormLabel>Level</FormLabel>
              <Select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                placeholder="All Levels"
              >
                {user.classes?.map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </Select>
            </FormControl>
          </GridItem>
          <GridItem>
            <FormControl>
              <FormLabel>Stream</FormLabel>
              <Select placeholder="All Streams">
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </Select>
            </FormControl>
          </GridItem>
        </Grid>
      </Box>

      {loading ? (
        <Box display='flex' justifyContent='center'>
          <Spinner size="xl" />
        </Box>
      ) : (
        <Table variant="simple" colorScheme="teal">
          <Thead bg="teal.500">
            <Tr>
              <Th>Student ID</Th>
              <Th>Name</Th>
              <Th>Level</Th>
              <Th>Stream</Th>
              <Th>Status</Th>
              <Th>Marked By</Th>
              <Th>Date</Th>
            </Tr>
          </Thead>
          <Tbody>
            <AnimatePresence>
              {attendance.map((record, index) => (
                <MotionTr 
                  key={record._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Td>{record.student?.studentID}</Td>
                  <Td>{record.student?.name}</Td>
                  <Td>{record.class}</Td>
                  <Td>{record.division}</Td>
                  <Td>
                    <Text 
                      color={record.status === 'present' ? 'green.500' : 'red.500'}
                      fontWeight="bold"
                      textTransform="capitalize"
                    >
                      {record.status}
                    </Text>
                  </Td>
                  <Td>{record.markedBy?.name}</Td>
                  <Td>{new Date(record.date).toLocaleDateString()}</Td>
                </MotionTr>
              ))}
            </AnimatePresence>
          </Tbody>
        </Table>
      )}
    </MotionBox>
  );
};

export default AttendancePage;