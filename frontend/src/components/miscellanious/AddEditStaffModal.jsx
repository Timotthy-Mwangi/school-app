import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  FormControl,
  FormLabel,
  Input,
  useToast,
  Select,
  Checkbox,
  CheckboxGroup,
  FormLabel as CheckboxFormLabel,
  HStack,
  VStack,
  Text,
} from '@chakra-ui/react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { addStaff, updateStaff } from '../../redux/features/staffSlice';

// Curriculum subjects based on Kenyan CBC curriculum
const curriculumSubjects = {
  'Playgroup': [
    'Language Activities',
    'Mathematical Activities', 
    'Environmental Activities',
    'Psychomotor and Creative Activities (Music & Movement)',
    'Religious Education Activities (CRE/IRE/HRE)'
  ],
  'Pre-Primary (PP1 & PP2)': [
    'Language Activities',
    'Mathematical Activities', 
    'Environmental Activities',
    'Psychomotor and Creative Activities (Music & Movement)',
    'Religious Education Activities (CRE/IRE/HRE)'
  ],
  'Lower Primary (Grade 1-3)': [
    'English Language Activities',
    'Kiswahili Language Activities / Kenya Sign Language',
    'Indigenous Language Activities / Braille Literacy Activities (optional)',
    'Mathematical Activities',
    'Environmental Activities (includes Hygiene & Nutrition)',
    'Religious Education Activities (CRE/IRE/HRE)',
    'Movement and Creative Activities'
  ],
  'Upper Primary (Grade 4-6)': [
    'English',
    'Kiswahili',
    'Mathematics',
    'Integrated Science (combines Science & Technology, Agriculture, Home Science)',
    'Social Studies (includes History, Geography, and Citizenship)',
    'Creative Arts (Music and Art & Craft)',
    'Religious Education (CRE/IRE/HRE)',
    'Physical and Health Education'
  ],
  'Junior Secondary (Grade 7-9)': [
    'Mathematics',
    'English',
    'Kiswahili',
    'Integrated Science',
    'Social Studies',
    'Creative Arts',
    'Physical and Health Education',
    'Religious Education',
    'Business Studies'
    // Optional/Elective subjects would be school-specific
  ],
  'Senior School (Grades 10 to 12) - Core Compulsory': [
    'English',
    'Kiswahili or Kenya Sign Language (KSL)',
    'Community Service Learning (CSL)',
    'Physical Education (PE)'
    // Note: Mathematics - Core Mathematics (STEM) or Essential Mathematics (Arts/Social Sciences)
  ]
};

// Flatten all subjects for easy selection (excluding explanations in parentheses for cleaner options)
const allCurriculumSubjects = [
  // Pre-Primary
  'Language Activities',
  'Mathematical Activities', 
  'Environmental Activities',
  'Psychomotor and Creative Activities',
  'Religious Education Activities',
  // Lower Primary
  'English Language Activities',
  'Kiswahili Language Activities',
  'Indigenous Language Activities',
  'Braille Literacy Activities',
  'Mathematical Activities',
  'Environmental Activities',
  'Religious Education Activities',
  'Movement and Creative Activities',
  // Upper Primary
  'English',
  'Kiswahili',
  'Mathematics',
  'Integrated Science',
  'Social Studies',
  'Creative Arts',
  'Religious Education',
  'Physical and Health Education',
  // Junior Secondary
  'Mathematics',
  'English',
  'Kiswahili',
  'Integrated Science',
  'Social Studies',
  'Creative Arts',
  'Physical and Health Education',
  'Religious Education',
  'Business Studies',
  // Senior School Core
  'English',
  'Kiswahili',
  'Kenya Sign Language',
  'Community Service Learning',
  'Physical Education'
  // Mathematics is special - handled separately based on pathway
];

// Remove duplicates while preserving order
const uniqueCurriculumSubjects = Array.from(new Set(allCurriculumSubjects));

const AddEditStaffModal = ({ isOpen, onClose, staff }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [subjects, setSubjects] = useState([]); // New: subjects selection
  const [classes, setClasses] = useState([]); // New: classes assignment
  const [loading, setLoading] = useState(false);

  const user = useSelector(state => state.userAuth.userInfo);
  const dispatch = useDispatch();
  const toast = useToast();

  useEffect(() => {
    if (staff) {
      setName(staff.name);
      setEmail(staff.email);
      setRole(staff.role);
      setSubjects(staff.subjects || []);
      setClasses(staff.classes || []);
    } else {
      setName('');
      setEmail('');
      setRole('');
      setSubjects([]);
      setClasses([]);
    }
  }, [staff]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const staffData = { name, email, role, subjects, classes };

      if (staff) {
        const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/staff/${staff._id}`, staffData, config);
        dispatch(addStaff(response.data)); // Using addStaff for update as well based on existing code
      } else {
        // Add password field for new staff - in a real app, this should be handled more securely
        const password = Math.random().toString(36).slice(-8); // Generate temporary password
        const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/staff`, Object.assign({}, staffData, { password }), config);
        dispatch(updateStaff(response.data));
        toast({
          title: 'Account created successfully',
          description: `Temporary password: ${password}. Please share this with the staff member and advise them to change it on first login.`,
          status: 'success',
          duration: 8000,
          isClosable: true,
          position: 'bottom-right'
        })
      }
      onClose();
    } catch (error) {
      console.error('Error saving staff account:', error.response ? error.response.data : error.message);
      toast({
        title: 'Error Occured',
        description: error.response?.data?.message || error.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'bottom-right'
      })
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{staff ? 'Edit Staff' : 'Add Staff'}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl isRequired>
            <FormLabel>Name</FormLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter staff name" />
          </FormControl>
          
          {!staff && (
            <>
              <FormControl isRequired>
                <FormLabel>Email</FormLabel>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter staff email" />
              </FormControl>
            </>
          )}
          
          <FormControl isRequired mt={4}>
            <FormLabel>Role</FormLabel>
            <Select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              placeholder='Select role'
            >
              <option value="">Select Role</option>
              <option value="Admin">Admin</option>
              <option value="Teacher">Teacher</option>
              <option value="Secretary">Secretary</option>
              <option value="Librarian">Librarian</option>
              <option value="Accountant">Accountant</option>
              <option value="Office Staff">Office Staff</option>
              <option value="Director/Principle">Director/Principle</option>
            </Select>
          </FormControl>
          
          {role === 'Teacher' && (
            <>
              <FormControl isRequired mt={4}>
                <FormLabel>Subjects</FormLabel>
                <CheckboxGroup>
                  <VStack spacing={2}>
                    {uniqueCurriculumSubjects.map((subject, index) => (
                      <HStack key={index} mb={1}>
                        <Checkbox
                          id={`subject-${index}`}
                          name="subjects"
                          value={subject}
                          isChecked={subjects.includes(subject)}
                          onChange={() => 
                            setSubjects(prevSubjects => 
                              prevSubjects.includes(subject)
                                ? prevSubjects.filter(s => s !== subject)
                                : prevSubjects.concat([subject])
                            )
                          }
                          colorScheme="teal"
                        />
                        <Text ml={2} fontSize="sm">{subject}</Text>
                      </HStack>
))}
                  </VStack>
                </CheckboxGroup>
                
                {/* Special Mathematics note */}
                <Text fontSize="xs" color="gray.500" mt={2}>
                  Note: For Senior School, Mathematics pathway depends on stream:
                  - STEM: Core Mathematics
                  - Arts & Sports / Social Sciences: Essential Mathematics
                </Text>
              </FormControl>
              
              <FormControl mt={4}>
                <FormLabel>Classes (for class teachers)</FormLabel>
                <CheckboxGroup>
                  <VStack spacing={2} alignItems="flex-start">
                    {/* Pre-Primary Levels */}
                    {['Playgroup', 'PP1', 'PP2'].map((level, index) => (
                      <HStack key={`pp-level-${index}`} mb={1}>
                        <Checkbox
                          id={`class-${level}`}
                          name="classes"
                          value={level}
                          isChecked={classes.includes(level)}
                          onChange={() => 
                            setClasses(prevClasses => 
                              prevClasses.includes(level)
                                ? prevClasses.filter(c => c !== level)
                                : prevClasses.concat([level])
                            )
                          }
                          colorScheme="teal"
                        />
                        <Text ml={2} fontSize="sm">{level}</Text>
                      </HStack>
                    ))}
                    {/* Grades 1-12 */}
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => i + 1).map((grade, index) => (
                      <HStack key={`grade-${index}`} mb={1}>
                        <Checkbox
                          id={`class-grade-${grade}`}
                          name="classes"
                          value={`Grade ${grade}`}
                          isChecked={classes.includes(`Grade ${grade}`)}
                          onChange={() => 
                            setClasses(prevClasses => 
                              prevClasses.includes(`Grade ${grade}`)
                                ? prevClasses.filter(c => c !== `Grade ${grade}`)
                                : prevClasses.concat([`Grade ${grade}`])
                            )
                          }
                          colorScheme="teal"
                        />
                        <Text ml={2} fontSize="sm">Grade {grade}</Text>
                      </HStack>
                    ))}
                    {/* Forms 1-4 for Senior School */}
                    {[0, 1, 2, 3].map((i, index) => {
                      const form = `Form ${i + 1}`;
                      return (
                        <HStack key={`form-${index}`} mb={1}>
                          <Checkbox
                            id={`class-form-${i + 1}`}
                            name="classes"
                            value={form}
                            isChecked={classes.includes(form)}
                            onChange={() =>
                              setClasses(prevClasses =>
                                prevClasses.includes(form)
                                  ? prevClasses.filter(c => c !== form)
                                  : [...prevClasses, form]
                              )
                            }
                            colorScheme="teal"
                          />
                          <Text ml={2} fontSize="sm">{form}</Text>
                        </HStack>
                      );
                    })}
                  </VStack>
                </CheckboxGroup>
              </FormControl>
            </>
          )}
          
          {role !== 'Teacher' && (
            <FormControl mt={4}>
              <FormLabel>Classes (Optional)</FormLabel>
              <CheckboxGroup>
                <VStack spacing={2} alignItems="flex-start">
                  {/* Pre-Primary Levels */}
                  {['Playgroup', 'PP1', 'PP2'].map((level, index) => (
                    <HStack key={`pp-other-${index}`} mb={1}>
                      <Checkbox
                        id={`class-other-${level}`}
                        name="classes"
                        value={level}
                        isChecked={classes.includes(level)}
                        onChange={() => 
                          setClasses(prevClasses => 
                            prevClasses.includes(level)
                              ? prevClasses.filter(c => c !== level)
                              : prevClasses.concat([level])
                          )
                        }
                        colorScheme="teal"
                      />
                      <Text ml={2} fontSize="sm">{level}</Text>
                    </HStack>
                  ))}
                  {/* Grades 1-12 */}
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => i + 1).map((grade, index) => (
                    <HStack key={`class-other-grade-${index}`} mb={1}>
                      <Checkbox
                        id={`class-other-grade-${grade}`}
                        name="classes"
                        value={`Grade ${grade}`}
                        isChecked={classes.includes(`Grade ${grade}`)}
                        onChange={() => 
                          setClasses(prevClasses => 
                            prevClasses.includes(`Grade ${grade}`)
                              ? prevClasses.filter(c => c !== `Grade ${grade}`)
                              : prevClasses.concat([`Grade ${grade}`])
                          )
                        }
                        colorScheme="teal"
                      />
                      <Text ml={2} fontSize="sm">Grade {grade}</Text>
                    </HStack>
                  ))}
                </VStack>
              </CheckboxGroup>
            </FormControl>
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            isLoading={loading}
            colorScheme="teal"
            onClick={handleSubmit}
          >
            {staff ? 'Update' : 'Add'}
          </Button>
          <Button variant="ghost" onClick={onClose} ml={3}>
            Cancel
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddEditStaffModal;