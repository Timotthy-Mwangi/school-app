import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Button, Spinner, Box, useToast, Text,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalCloseButton,
  FormControl, FormLabel, Input, Select, useDisclosure, Grid, GridItem
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSelector } from 'react-redux';

const MotionBox = motion.create(Box);
const MotionTr = motion.create(Tr);

const GradesPage = () => {
  const [loading, setLoading] = useState(true);
  const [grades, setGrades] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const [allSubjects, setAllSubjects] = useState([]);
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [newGrade, setNewGrade] = useState({
    studentId: '',
    subject: '',
    examType: 'quiz',
    examName: '',
    marks: '',
    maxMarks: '100'
  });

  const user = useSelector(state => state.userAuth.userInfo);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/data/subjects`, config);
        setAllSubjects(res.data || []);
      } catch (err) {
        console.error('Failed to fetch subjects', err);
      }
    };
    fetchSubjects();
  }, [user.token]);

  useEffect(() => {
    fetchGrades();
  }, [selectedClass]);

  const fetchGrades = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const baseUrl = import.meta.env.VITE_BACKEND_URL;
      let url;
      if (!selectedClass || selectedClass === 'all') {
        url = `${baseUrl}/api/grades`;
      } else {
        url = `${baseUrl}/api/grades/class/${selectedClass}`;
      }
      const response = await axios.get(url, config);
      setGrades(response.data);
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

  const handleSubmitGrade = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/grades`,
        {
          ...newGrade,
          class: selectedClass,
          division: grades[0]?.division || 'A',
          academicYear: new Date().getFullYear().toString(),
          term: 'Term 1'
        },
        config
      );
      
      toast({ title: 'Success', description: 'Grade entered successfully', status: 'success', duration: 3000 });
      onClose();
      fetchGrades();
    } catch (err) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000
      });
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Grades Report', 14, 15);
    
    const tableColumn = ['Student', 'Subject', 'Exam Type', 'Exam Name', 'Marks', 'Percentage'];
    const tableRows = [];

    grades.forEach(grade => {
      tableRows.push([
        grade.student?.name || '-',
        grade.subject || '-',
        grade.examType || '-',
        grade.examName || '-',
        `${grade.marks}/${grade.maxMarks}`,
        `${((grade.marks / grade.maxMarks) * 100).toFixed(1)}%`
      ]);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 25,
      theme: 'striped',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [20, 184, 166] },
    });

    doc.save(`grades_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  return (
    <MotionBox 
      p={4}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Text fontSize="3xl" fontWeight="semibold" mb={4}>
        Grades Management
      </Text>

      <Box mb={4} p={4} borderWidth="1px" borderRadius="lg">
        <Button colorScheme="teal" onClick={onOpen} mb={4}>
          Enter New Grade
        </Button>
        <Button colorScheme="orange" ml={4} onClick={handleExportPDF} mb={4}>
          Download PDF
        </Button>
        
        <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={4}>
          <GridItem>
            <FormControl>
              <FormLabel>Select Level</FormLabel>
              <Select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                <option value="all">All Levels</option>
                {user.classes?.map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </Select>
            </FormControl>
          </GridItem>
          <GridItem>
            <FormControl>
              <FormLabel>Subject</FormLabel>
              <Select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
                <option value="">All Subjects</option>
                {allSubjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </Select>
            </FormControl>
          </GridItem>
          <GridItem>
            <FormControl>
              <FormLabel>Exam Type</FormLabel>
              <Select value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)}>
                <option value="">All Types</option>
                <option value="term">Term Exam</option>
                <option value="quiz">Quiz</option>
                <option value="assignment">Assignment</option>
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
              <Th>Student</Th>
              <Th>Subject</Th>
              <Th>Exam Type</Th>
              <Th>Exam Name</Th>
              <Th>Marks</Th>
              <Th>Percentage</Th>
            </Tr>
          </Thead>
          <Tbody>
            <AnimatePresence>
              {grades.map((grade, index) => (
                <MotionTr 
                  key={grade._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Td>{grade.student?.name}</Td>
                  <Td>{grade.subject}</Td>
                  <Td>{grade.examType}</Td>
                  <Td>{grade.examName}</Td>
                  <Td>{grade.marks}/{grade.maxMarks}</Td>
                  <Td>{((grade.marks / grade.maxMarks) * 100).toFixed(1)}%</Td>
                </MotionTr>
              ))}
            </AnimatePresence>
          </Tbody>
        </Table>
      )}

      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Enter New Grade</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb={3}>
              <FormLabel>Student ID</FormLabel>
              <Input 
                value={newGrade.studentId}
                onChange={(e) => setNewGrade({...newGrade, studentId: e.target.value})}
                placeholder="Enter student ID"
              />
            </FormControl>
            <FormControl mb={3}>
              <FormLabel>Subject</FormLabel>
              <Select 
                value={newGrade.subject}
                onChange={(e) => setNewGrade({...newGrade, subject: e.target.value})}
              >
                <option value="">Select Subject</option>
                {user.subjects?.length > 0 ? user.subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                )) : allSubjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </Select>
            </FormControl>
            <FormControl mb={3}>
              <FormLabel>Exam Type</FormLabel>
              <Select 
                value={newGrade.examType}
                onChange={(e) => setNewGrade({...newGrade, examType: e.target.value})}
              >
                <option value="quiz">Quiz</option>
                <option value="assignment">Assignment</option>
                <option value="term">Term Exam</option>
                <option value="midterm">Midterm</option>
                <option value="final">Final</option>
              </Select>
            </FormControl>
            <FormControl mb={3}>
              <FormLabel>Exam Name</FormLabel>
              <Input 
                value={newGrade.examName}
                onChange={(e) => setNewGrade({...newGrade, examName: e.target.value})}
                placeholder="e.g., Math Quiz 1"
              />
            </FormControl>
            <FormControl mb={3}>
              <FormLabel>Marks</FormLabel>
              <Input 
                type="number"
                value={newGrade.marks}
                onChange={(e) => setNewGrade({...newGrade, marks: e.target.value})}
              />
            </FormControl>
            <FormControl mb={3}>
              <FormLabel>Max Marks</FormLabel>
              <Input 
                type="number"
                value={newGrade.maxMarks}
                onChange={(e) => setNewGrade({...newGrade, maxMarks: e.target.value})}
              />
            </FormControl>
            <Button colorScheme="teal" onClick={handleSubmitGrade} w="100%">
              Submit
            </Button>
          </ModalBody>
        </ModalContent>
      </Modal>
    </MotionBox>
  );
};

export default GradesPage;
