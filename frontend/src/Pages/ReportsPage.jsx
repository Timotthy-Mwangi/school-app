import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { 
  Table, Thead, Tbody, Tr, Th, Td, Spinner, Box, Text, useToast, 
  FormControl, FormLabel, Select, Grid, GridItem, useColorModeValue, Badge, Button
} from '@chakra-ui/react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

const MotionBox = motion.create(Box);
const MotionTr = motion.create(Tr);

const ReportsPage = () => {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [reportType, setReportType] = useState('level');
  const [allLevels, setAllLevels] = useState([]);
  const [allStreams, setAllStreams] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [filters, setFilters] = useState({
    level: 'grade1',
    class: '',
    division: '',
    subject: '',
    examType: 'term',
    academicYear: new Date().getFullYear().toString(),
    term: 'Term 1'
  });

  const user = useSelector(state => state.userAuth.userInfo);
  const toast = useToast();

  useEffect(() => {
    const fetchMetaData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const [levelsRes, streamsRes, subjectsRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/data/classes`, config),
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/data/classes/all/streams`, config),
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/data/subjects`, config),
        ]);
        setAllLevels(levelsRes.data || []);
        setAllStreams(streamsRes.data || []);
        setAllSubjects(subjectsRes.data || []);
      } catch (err) {
        console.error('Failed to fetch meta data', err);
      }
    };
    fetchMetaData();
  }, [user.token]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      let response;
      
      if (reportType === 'level') {
        response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/reports/merit/level`,
          { ...config, params: { ...filters, class: undefined, division: undefined } }
        );
      } else if (reportType === 'stream') {
        response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/reports/merit/stream`,
          { ...config, params: { ...filters } }
        );
      } else {
        response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/reports/merit`,
          { ...config, params: { ...filters } }
        );
      }
      
      setReport(response.data);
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

  useEffect(() => {
    fetchReport();
  }, [reportType]);

  const cardBg = useColorModeValue('white', 'gray.800');

  return (
    <MotionBox 
      p={4}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Text fontSize="3xl" fontWeight="semibold" mb={4}>
        Exam Reports & Merit Lists
      </Text>

      <Box mb={4} p={4} borderWidth="1px" borderRadius="lg" bg={cardBg}>
        <Grid templateColumns={{ base: '1fr', md: 'repeat(4, 1fr)' }} gap={4}>
          <GridItem>
            <FormControl>
              <FormLabel>Report Type</FormLabel>
              <Select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="level">By Level</option>
                <option value="stream">By Stream</option>
                <option value="full">Full Merit Report</option>
              </Select>
            </FormControl>
          </GridItem>
          {reportType === 'level' && (
            <GridItem>
              <FormControl>
                <FormLabel>Level</FormLabel>
                <Select value={filters.level} onChange={(e) => setFilters({...filters, level: e.target.value})}>
                  <option value="">All Levels</option>
                  {allLevels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </Select>
              </FormControl>
            </GridItem>
          )}
          {reportType === 'stream' && (
            <>
              <GridItem>
                <FormControl>
                  <FormLabel>Level</FormLabel>
                  <Select value={filters.class} onChange={(e) => setFilters({...filters, class: e.target.value, division: ''})}>
                    <option value="">Select Level</option>
                    {allLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </Select>
                </FormControl>
              </GridItem>
              <GridItem>
                <FormControl>
                  <FormLabel>Stream</FormLabel>
                  <Select value={filters.division} onChange={(e) => setFilters({...filters, division: e.target.value})}>
                    <option value="">Select Stream</option>
                    {allStreams.map(stream => (
                      <option key={stream} value={stream}>{stream}</option>
                    ))}
                  </Select>
                </FormControl>
              </GridItem>
            </>
          )}
          <GridItem>
            <FormControl>
              <FormLabel>Subject</FormLabel>
              <Select value={filters.subject} onChange={(e) => setFilters({...filters, subject: e.target.value})}>
                <option value="">All Subjects</option>
                {allSubjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </Select>
            </FormControl>
          </GridItem>
        </Grid>
        <Box mt={4}>
          <Select value={filters.examType} onChange={(e) => setFilters({...filters, examType: e.target.value})} w="200px">
            <option value="term">Term Exam</option>
            <option value="quiz">Quiz</option>
            <option value="assignment">Assignment</option>
            <option value="midterm">Midterm</option>
            <option value="final">Final</option>
          </Select>
        </Box>
      </Box>

      <Box mb={4}>
        <Button colorScheme="teal" onClick={fetchReport}>Generate Report</Button>
      </Box>

      {loading ? (
        <Box display='flex' justifyContent='center'>
          <Spinner size="xl" />
        </Box>
      ) : report ? (
        <Box borderWidth="1px" borderRadius="lg" overflow="hidden">
          {reportType === 'level' && report.meritList && (
            <>
              <Box p={4} bg="teal.500">
                <Text color="white" fontWeight="bold">
                  Merit List - {report.level}
                </Text>
                <Text color="white">
                  Highest: {report.highest?.student?.name} ({report.highest?.percentage}%)
                </Text>
                <Text color="white">
                  Lowest: {report.lowest?.student?.name} ({report.lowest?.percentage}%)
                </Text>
              </Box>
              <Table variant="simple">
                <Thead bg="gray.100">
                  <Tr>
                    <Th>Rank</Th>
                    <Th>Student</Th>
                    <Th>Student ID</Th>
                    <Th>Marks</Th>
                    <Th>Percentage</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  <AnimatePresence>
                    {report.meritList?.map((item, index) => (
                      <MotionTr 
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Td>{item.rank}</Td>
                        <Td>{item.student?.name}</Td>
                        <Td>{item.student?.studentID}</Td>
                        <Td>{item.marks}/{item.maxMarks}</Td>
                        <Td>
                          <Badge colorScheme={item.percentage >= 50 ? 'green' : 'red'}>
                            {item.percentage}%
                          </Badge>
                        </Td>
                      </MotionTr>
                    ))}
                  </AnimatePresence>
                </Tbody>
              </Table>
            </>
          )}
          {reportType === 'stream' && report.meritList && (
            <>
              <Box p={4} bg="teal.500">
                <Text color="white" fontWeight="bold">
                  Merit List - {report.stream}
                </Text>
                <Text color="white">
                  Highest: {report.highest?.student?.name} ({report.highest?.percentage}%)
                </Text>
                <Text color="white">
                  Lowest: {report.lowest?.student?.name} ({report.lowest?.percentage}%)
                </Text>
              </Box>
              <Table variant="simple">
                <Thead bg="gray.100">
                  <Tr>
                    <Th>Rank</Th>
                    <Th>Student</Th>
                    <Th>Student ID</Th>
                    <Th>Marks</Th>
                    <Th>Percentage</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  <AnimatePresence>
                    {report.meritList?.map((item, index) => (
                      <MotionTr 
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Td>{item.rank}</Td>
                        <Td>{item.student?.name}</Td>
                        <Td>{item.student?.studentID}</Td>
                        <Td>{item.marks}/{item.maxMarks}</Td>
                        <Td>
                          <Badge colorScheme={item.percentage >= 50 ? 'green' : 'red'}>
                            {item.percentage}%
                          </Badge>
                        </Td>
                      </MotionTr>
                    ))}
                  </AnimatePresence>
                </Tbody>
              </Table>
            </>
          )}
          {reportType === 'full' && report && (
            <Box p={4}>
              <Text fontSize="2xl" fontWeight="bold" mb={4}>Full Merit Report</Text>
              <Grid templateColumns="repeat(3, 1fr)" gap={4} mb={6}>
                <Box p={3} bg="blue.50" borderRadius="md">
                  <Text fontWeight="bold">Total Students</Text>
                  <Text fontSize="2xl">{report.summary?.totalStudents || 0}</Text>
                </Box>
                <Box p={3} bg="blue.50" borderRadius="md">
                  <Text fontWeight="bold">Total Exams</Text>
                  <Text fontSize="2xl">{report.summary?.totalExams || 0}</Text>
                </Box>
                <Box p={3} bg="blue.50" borderRadius="md">
                  <Text fontWeight="bold">Overall Average</Text>
                  <Text fontSize="2xl">{report.summary?.overallAverage || 0}%</Text>
                </Box>
              </Grid>
              {report.topPerformers && report.topPerformers.length > 0 && (
                <Box mb={6}>
                  <Text fontSize="xl" fontWeight="bold" mb={2}>Top Performers</Text>
                  <Table variant="simple">
                    <Thead bg="green.100"><Tr><Th>Name</Th><Th>Student ID</Th><Th>Percentage</Th></Tr></Thead>
                    <Tbody>
                      {report.topPerformers.map((p, i) => (
                        <Tr key={i}><Td>{p.name}</Td><Td>{p.studentID}</Td><Td>{p.percentage}%</Td></Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Box>
              )}
              {report.weakPerformers && report.weakPerformers.length > 0 && (
                <Box>
                  <Text fontSize="xl" fontWeight="bold" mb={2}>Weak Performers</Text>
                  <Table variant="simple">
                    <Thead bg="red.100"><Tr><Th>Name</Th><Th>Student ID</Th><Th>Percentage</Th></Tr></Thead>
                    <Tbody>
                      {report.weakPerformers.map((p, i) => (
                        <Tr key={i}><Td>{p.name}</Td><Td>{p.studentID}</Td><Td>{p.percentage}%</Td></Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Box>
              )}
            </Box>
          )}
        </Box>
      ) : null}
    </MotionBox>
  );
};

export default ReportsPage;
