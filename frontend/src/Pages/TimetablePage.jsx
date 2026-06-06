import React, { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Box, Spinner, Button, useDisclosure, Text, useToast, Badge, Input, Select, Stack, FormControl, FormLabel
} from '@chakra-ui/react';
import axios from 'axios';
import AddEditTimetableModal from '../components/miscellanious/AddEditTimetableModal';
import TimetableDeleteConfirmModal from '../components/miscellanious/TimetableDeleteConfirmModal';
import { useDispatch, useSelector } from 'react-redux';

const TimetablePage = () => {
  const [loading, setLoading] = useState(true);
  const [editingEntry, setEditingEntry] = useState(null);
  const [deletingEntry, setDeletingEntry] = useState(null);
  const [allLevels, setAllLevels] = useState([]);
  const [allStreams, setAllStreams] = useState([]);
  const [pdfLevel, setPdfLevel] = useState('');
  const [pdfStream, setPdfStream] = useState('');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();

  const user = useSelector(state => state.userAuth.userInfo);
  const [timetableEntries, setTimetableEntries] = useState([]);
  const [filteredTimetableEntries, setFilteredTimetableEntries] = useState([]);

  useEffect(() => {
    const fetchMetaData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const [levelsRes, streamsRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/data/classes`, config),
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/data/classes/all/streams`, config),
        ]);
        setAllLevels(levelsRes.data || []);
        setAllStreams(streamsRes.data || []);
      } catch (err) {
        console.error('Failed to fetch meta data', err);
      }
    };
    fetchMetaData();
  }, [user.token]);

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };

        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/timetable`, config);
        setTimetableEntries(response.data);
        setFilteredTimetableEntries(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching timetable:', err.message);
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

    fetchTimetable();
  }, [user.token]);

  useEffect(() => {
    let entries = timetableEntries;
    if (pdfLevel) {
      entries = entries.filter(e => e.level === pdfLevel);
    }
    if (pdfStream) {
      entries = entries.filter(e => e.stream === pdfStream);
    }
    setFilteredTimetableEntries(entries);
  }, [pdfLevel, pdfStream, timetableEntries]);

  const handleAddEdit = (entry = null) => {
    setEditingEntry(entry);
    onOpen(); // Open modal for add/edit
  };

  const handleDeleteConfirmation = (entry) => {
    setDeletingEntry(entry);
    onDeleteOpen(); // Open the delete confirmation modal
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Timetable', 14, 15);
    
    const tableColumn = ['Level', 'Stream', 'Day of Week', 'Start Time', 'End Time', 'Subject', 'Teacher'];
    const tableRows = [];

    filteredTimetableEntries.forEach(entry => {
      const row = [
        entry.level,
        entry.stream || '-',
        Array.isArray(entry.dayOfWeek) ? entry.dayOfWeek.join(', ') : entry.dayOfWeek || '-',
        entry.startTime || '-',
        entry.endTime || '-',
        Array.isArray(entry.subject) ? entry.subject.join(', ') : entry.subject || '-',
        entry.teacher ? entry.teacher.name : '-',
      ];
      tableRows.push(row);
    });

    if (tableRows.length === 0) {
      doc.setFontSize(12);
      doc.text('No timetable entries to display.', 14, 25);
    } else {
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 20,
        theme: 'striped',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [6, 182, 212] },
      });
    }

    doc.save(`timetable_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  // Determine permissions
  const isTimetableManager = ['Admin', 'Secretary', 'Director/Principle'].includes(user.role);
  const isAdmin = user.role === 'Admin';

  const toast = useToast();

  return (
    <Box p={2} justifyContent='center'>
      <Text fontSize="3xl" fontWeight="semibold" textAlign="center" mb={6}>
        Timetable Management
      </Text>
      <Box textAlign="center" mb={4}>
        {isTimetableManager && (
          <Button colorScheme="teal" onClick={() => handleAddEdit(null)}>
            Add Timetable Entry
          </Button>
        )}
        {(isTimetableManager || isAdmin) && (
          <Button colorScheme="orange" ml={4} onClick={handleExportPDF}>
            Download PDF
          </Button>
        )}
      </Box>

      <Stack direction={{ base: 'column', md: 'row' }} spacing={4} mb={6}>
        <FormControl maxW={{ base: '100%', md: '300px' }}>
          <FormLabel>Level</FormLabel>
          <Select value={pdfLevel} onChange={(e) => setPdfLevel(e.target.value)}>
            <option value="">All Levels</option>
            {allLevels.map(level => (
              <option key={level} value={level}>{level}</option>
            ))}
          </Select>
        </FormControl>
        <FormControl maxW={{ base: '100%', md: '300px' }}>
          <FormLabel>Stream</FormLabel>
          <Select value={pdfStream} onChange={(e) => setPdfStream(e.target.value)}>
            <option value="">All Streams</option>
            {allStreams.map(stream => (
              <option key={stream} value={stream}>{stream}</option>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {loading ? (
        <Box mt={4} display='flex' justifyContent='center'>
          <Spinner size="xl" />
        </Box>
      ) : (
        <Table variant="simple" colorScheme="cyan" border="2px" borderColor="cyan.500"  mx="auto" width='800px'>
          <Thead bg="cyan.500">
            <Tr>
              <Th>Level</Th>
              <Th>Stream</Th>
              <Th>Day of Week</Th>
              <Th>Start Time</Th>
              <Th>End Time</Th>
              <Th>Subject</Th>
              <Th>Teacher</Th>
              {(isTimetableManager || isAdmin) && <Th>Actions</Th>}
            </Tr>
          </Thead>
          <Tbody>
            {filteredTimetableEntries.map(entry => (
              <Tr key={entry._id}>
                <Td>{entry.level}</Td>
                <Td>{entry.stream || '-'}</Td>
                <Td>{Array.isArray(entry.dayOfWeek) ? entry.dayOfWeek.join(', ') : entry.dayOfWeek || '-'}</Td>
                <Td>{entry.startTime}</Td>
                <Td>{entry.endTime}</Td>
                <Td>{Array.isArray(entry.subject) ? entry.subject.join(', ') : entry.subject || '-'}</Td>
                <Td>{entry.teacher ? entry.teacher.name : '-'}</Td>
                <Td>
                  {isTimetableManager && (
                    <Button colorScheme="blue" size="sm" mr={2} onClick={() => handleAddEdit(entry)}>
                      Edit
                    </Button>
                  )}
                  {isAdmin && (
                    <Button colorScheme="red" size="sm" ml={2} onClick={() => handleDeleteConfirmation(entry)}>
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
        <AddEditTimetableModal
          isOpen={isOpen}
          onClose={onClose}
          timetableEntry={editingEntry}
        />
      )}

      {/* Modal for Delete Confirmation */}
      {isDeleteOpen && (
        <TimetableDeleteConfirmModal
          isOpen={isDeleteOpen}
          onClose={onDeleteClose}
          timetableEntry={deletingEntry}
        />
      )}
    </Box>
  );
};

export default TimetablePage;
