import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, MenuButton, MenuList, MenuItem, MenuDivider, Button, Avatar, Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalCloseButton, Text, Box, VStack, HStack, Grid, GridItem, Input, InputGroup, InputLeftElement, Select, FormControl, FormLabel, useDisclosure, IconButton } from '@chakra-ui/react';
import { ChevronDownIcon, CloseIcon, HamburgerIcon, SearchIcon, ChevronRightIcon, ArrowForwardIcon, AddIcon } from '@chakra-ui/icons';
import { logout } from '../redux/features/authSlice'
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const MotionBox = motion.create(Box);

const Navbar = ({ baseRoute, children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(state => state.userAuth.userInfo);
  const { isOpen: isProfileOpen, onOpen: onProfileOpen, onClose: onProfileClose } = useDisclosure();
  const { isOpen: isLogoutOpen, onOpen: onLogoutOpen, onClose: onLogoutClose } = useDisclosure();

  const logoutHandler = () => {
    dispatch(logout());
    navigate('/login');
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const openProfileModal = () => setIsProfileModalOpen(true);
  const closeProfileModal = () => setIsProfileModalOpen(false);

    const navLinks = [
      { to: '/students', label: 'Student Details', roles: ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary'] },
      { to: '/fees', label: 'Fee Details', roles: ['Admin', 'Director/Principle', 'Accountant'] },
      { to: '/library', label: 'Library', roles: ['Admin', 'Director/Principle', 'Librarian', 'Accountant', 'Teacher', 'Secretary'] },
      { to: '/attendance', label: 'Attendance', roles: ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary'] },
       { to: '/grades', label: 'Grades', roles: ['Admin', 'Director/Principle', 'Teacher', 'Secretary'] },
      { to: '/notices', label: 'Notices', roles: ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary', 'Librarian'] },
       { to: '/reports', label: 'Exam Reports', roles: ['Admin', 'Director/Principle', 'Teacher', 'Secretary'] },
      { to: '/timetable', label: 'Timetable', roles: ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary'] },
      { to: '/accounts', label: 'Account Management', roles: ['Admin', 'Director/Principle'] },
      { to: '/inventory', label: 'Inventory', roles: ['Admin', 'Director/Principle', 'Accountant', 'Secretary'] },
      { to: '/expenses', label: 'Expenses', roles: ['Admin', 'Director/Principle', 'Accountant', 'Secretary'] },
      { to: '/events', label: 'Events', roles: ['Admin', 'Director/Principle', 'Secretary'] },
      { to: '/streams', label: 'Stream Manager', roles: ['Admin', 'Director/Principle'] },
].filter(link => link.roles.includes(user?.role));

    const cardLinks = [
      { to: '/students', label: 'Student Details', desc: 'Manage student records', icon: '🎓', roles: ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary'] },
       { to: '/fees', label: 'Fee Details', desc: 'Track & collect fees', icon: '💰', roles: ['Admin', 'Director/Principle', 'Accountant', 'Secretary'] },
      { to: '/library', label: 'Library', desc: 'Books & borrowing', icon: '📚', roles: ['Admin', 'Director/Principle', 'Librarian', 'Accountant', 'Teacher', 'Secretary'] },
      { to: '/attendance', label: 'Attendance', desc: 'Track daily attendance', icon: '📋', roles: ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary'] },
       { to: '/grades', label: 'Grades', desc: 'Academic performance', icon: '📊', roles: ['Admin', 'Director/Principle', 'Teacher', 'Secretary'] },
      { to: '/notices', label: 'Notices', desc: 'School announcements', icon: '📢', roles: ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary', 'Librarian'] },
       { to: '/reports', label: 'Exam Reports', desc: 'Results & analytics', icon: '📈', roles: ['Admin', 'Director/Principle', 'Teacher', 'Secretary'] },
      { to: '/timetable', label: 'Timetable', desc: 'Class schedules', icon: '🕐', roles: ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary'] },
      { to: '/accounts', label: 'Account Management', desc: 'User accounts & roles', icon: '👥', roles: ['Admin', 'Director/Principle'] },
       { to: '/inventory', label: 'Inventory', desc: 'School assets tracking', icon: '📦', roles: ['Admin', 'Director/Principle', 'Accountant'] },
       { to: '/expenses', label: 'Expenses', desc: 'Financial records', icon: '💳', roles: ['Admin', 'Director/Principle', 'Accountant'] },
{ to: '/events', label: 'Events', desc: 'Schedule school events', icon: '🎉', roles: ['Admin', 'Director/Principle', 'Secretary'] },
      { to: '/streams', label: 'Stream Manager', desc: 'Manage levels and streams', icon: '📂', roles: ['Admin', 'Director/Principle'] },
].filter(link => link.roles.includes(user?.role));

  const [filteredCards, setFilteredCards] = useState(cardLinks);
  const [studentQuery, setStudentQuery] = useState('');
  const [studentResults, setStudentResults] = useState([]);
  const [studentLoading, setStudentLoading] = useState(false);

  const fetchStudents = async (q) => {
    if (!q.trim()) {
      setStudentResults([]);
      return;
    }
    setStudentLoading(true);
    try {
      const token = user?.token;
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/students?query=${encodeURIComponent(q)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudentResults(res.data || []);
    } catch (err) {
      setStudentResults([]);
    } finally {
      setStudentLoading(false);
    }
  };

  useEffect(() => {
    if (user?.token) {
      fetchStudents(studentQuery);
    }
  }, [studentQuery]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
        setIsMobileOpen(false);
      } else {
        setIsSidebarOpen(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  useEffect(() => {
    if (!searchText.trim()) {
      setFilteredCards(cardLinks);
    } else {
      const lowerSearch = searchText.toLowerCase();
      setFilteredCards(
        cardLinks.filter(card =>
          card.label.toLowerCase().includes(lowerSearch) ||
          card.desc.toLowerCase().includes(lowerSearch) ||
          (card.icon && card.icon.toLowerCase().includes(lowerSearch))
        )
      );
    }
  }, [searchText, cardLinks]);

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 30
            }}
            onClick={() => setIsMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <MotionBox
        position="fixed"
        top="0"
        left="0"
        h="100vh"
        w={isSidebarOpen ? "260px" : "110px"}
        bg="blue.600"
        zIndex={40}
        transition={{ width: { duration: 0.3, ease: "easeInOut" } }}
        overflow="hidden"
        display="flex"
        flexDir="column"
        boxShadow="2px 0 8px rgba(0,0,0,0.15)"
      >
        {/* Sidebar Header */}
        <MotionBox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          p={isSidebarOpen ? 4 : 3}
          borderBottom="1px solid rgba(255,255,255,0.1)"
          display="flex"
          alignItems="center"
          gap={3}
          minH={"80px"}
        >
          {!isSidebarOpen && (
            <Box
              as={motion.div}
              whileHover={{ scale: 1.05 }}
              cursor="pointer"
              display="flex"
              alignItems="center"
              justifyContent="center"
              w="44px"
              h="44px"
              bg="blue.500"
              borderRadius="50%"
              boxShadow="0 2px 4px rgba(0,0,0,0.2)"
            >
              <Avatar size="sm" name={user?.name} src={user?.pic} />
            </Box>
          )}
          {isSidebarOpen && (
            <>
              <Box
                as={motion.div}
                whileHover={{ scale: 1.05 }}
                cursor="pointer"
                onClick={openProfileModal}
              >
                <Avatar size="sm" name={user?.name} src={user?.pic} />
              </Box>
              <VStack align="start" spacing={0} flex={1} minW={0}>
                <Text fontSize="md" fontWeight="bold" color="white" noOfLines={1}>
                  {user?.name ? user.name : 'User'}
                </Text>
                <Text fontSize="xs" color="blue.200" noOfLines={1}>
                  {user?.role ? user.role : ''}
                </Text>
              </VStack>
              <IconButton
                icon={<HamburgerIcon />}
                color="white"
                cursor="pointer"
                onClick={toggleSidebar}
                size="sm"
                variant="ghost"
                aria-label="Toggle sidebar"
                _hover={{ color: 'blue.200', bg: 'blue.500' }}
              />
            </>
          )}
          {!isSidebarOpen && (
            <IconButton
              icon={<CloseIcon boxSize={3} />}
              color="white"
              cursor="pointer"
              ml="auto"
              onClick={toggleSidebar}
              size="xs"
              variant="ghost"
              aria-label="Expand sidebar"
              _hover={{ color: 'blue.200', bg: 'blue.500' }}
            />
          )}
        </MotionBox>

        {/* Navigation Links */}
        <MotionBox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          flex={1}
          overflowY="auto"
          overflowX="hidden"
          p={isSidebarOpen ? 4 : 2}
        >
          {isSidebarOpen ? (
            <>
              <Box mb={4} p={3} bg="blue.500" borderRadius="md">
                <Text fontSize="xl" fontWeight="bold" color="white" textAlign="center">
                  {user?.role} Dashboard
                </Text>
              </Box>

              <VStack align="stretch" spacing={1}>
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index + 0.5 }}
                  >
                    <Box
                      as={Link}
                      to={link.to}
                      p={3}
                      borderRadius="md"
                      display="flex"
                      alignItems="center"
                      gap={3}
                      textDecoration="none"
                      bg={isActive(link.to) ? 'blue.500' : 'transparent'}
                      color={isActive(link.to) ? 'white' : 'blue.100'}
                      fontWeight={isActive(link.to) ? '600' : '400'}
                      position="relative"
                      _hover={{
                        bg: 'blue.500',
                        color: 'white',
                        transform: 'translateX(4px)',
                      }}
                      transition={{ all: '0.2s' }}
                    >
                      <Box
                        w={isActive(link.to) ? '4px' : '2px'}
                        h="20px"
                        bg={isActive(link.to) ? 'white' : 'blue.300'}
                        borderRadius="full"
                        transition={{ all: '0.2s' }}
                      />
                      <Text fontSize="sm" noOfLines={1}>
                        {link.label}
                      </Text>
                    </Box>
                  </motion.div>
                ))}
              </VStack>
            </>
          ) : (
            <VStack align="stretch" spacing={2} mt={4}>
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.05 * index + 0.3 }}
                >
                  <Box
                    as={Link}
                    to={link.to}
                    p={3}
                    borderRadius="md"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    textDecoration="none"
                    bg={isActive(link.to) ? 'blue.500' : 'transparent'}
                    color={isActive(link.to) ? 'white' : 'blue.100'}
                    position="relative"
                    _hover={{
                      bg: 'blue.500',
                      color: 'white',
                      transform: 'scale(1.05)',
                    }}
                    transition={{ all: '0.2s' }}
                    title={link.label}
                  >
                    {isActive(link.to) && (
                      <Box
                        position="absolute"
                        left="0"
                        top="50%"
                        transform="translateY(-50%)"
                        w="4px"
                        h="24px"
                        bg="white"
                        borderRadius="full"
                      />
                    )}
                  </Box>
                </motion.div>
              ))}
            </VStack>
          )}
        </MotionBox>

        {/* Sidebar Footer */}
        <MotionBox
          p={isSidebarOpen ? 3 : 2}
          borderTop="1px solid rgba(255,255,255,0.1)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <HStack
            spacing={isSidebarOpen ? 3 : 0}
            justify={isSidebarOpen ? 'flex-start' : 'center'}
          >
            {isSidebarOpen && (
              <Button
                size="sm"
                colorScheme="red"
                variant="solid"
                onClick={logoutHandler}
                leftIcon={<CloseIcon />}
                borderRadius="md"
                _hover={{ transform: 'translateY(-1px)', boxShadow: 'md' }}
                transition="all 0.2s"
              >
                Logout
              </Button>
            )}
            {!isSidebarOpen && (
              <IconButton
                icon={<ChevronDownIcon />}
                color="white"
                cursor="pointer"
                onClick={logoutHandler}
                size="sm"
                variant="ghost"
                aria-label="Logout"
                title="Logout"
                _hover={{ color: 'blue.200', bg: 'blue.500' }}
              />
            )}
          </HStack>
        </MotionBox>
      </MotionBox>

      {/* Dashboard Header (search bar) */}
      <Box
        as="header"
        position="sticky"
        top="0"
        zIndex={35}
        bg="white"
        boxShadow="0 1px 3px rgba(0,0,0,0.1)"
        px={{ base: 4, md: 6 }}
        py={3}
        ml={isSidebarOpen ? { base: 0, lg: '260px' } : { base: 0, lg: '110px' }}
        transition={{ marginLeft: { duration: 0.3, ease: "easeInOut" } }}
      >
        <HStack maxW="1920px" mx="auto" spacing={4}>
          <InputGroup maxW="400px">
            <InputLeftElement pointerEvents="none">
              <SearchIcon color="gray.400" />
            </InputLeftElement>
            <Input
              placeholder="Search student by name, email, ID..."
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              bg="gray.50"
              borderRadius="md"
              border="1px"
              borderColor="gray.200"
              _focus={{ borderColor: 'blue.400', boxShadow: '0 0 0 1px blue.400' }}
            />
          </InputGroup>
          <Button
            as={Link}
            to="/students"
            colorScheme="blue"
            borderRadius="md"
            leftIcon={<AddIcon />}
            _hover={{ transform: 'translateY(-1px)', boxShadow: 'md' }}
            transition="all 0.2s"
          >
            Add Student
          </Button>
          <HStack ml="auto">
            <Menu>
              <MenuButton as={Button} rightIcon={<ChevronDownIcon />} variant="ghost" size="sm">
                {user?.name ? user.name : 'Profile'}
              </MenuButton>
              <MenuList>
                <MenuItem onClick={openProfileModal}>My Profile</MenuItem>
                <MenuDivider />
                <MenuItem onClick={() => setIsProfileModalOpen(true)}>Settings</MenuItem>
                <MenuDivider />
                <MenuItem onClick={logoutHandler} color="red.500">Logout</MenuItem>
              </MenuList>
            </Menu>
          </HStack>
        </HStack>
        {/* Search results dropdown */}
        {studentLoading ? (
          <Box mt={2} p={2} bg="white" borderRadius="md" boxShadow="md" maxW="400px">
            <Text fontSize="sm" color="gray.500">Searching students...</Text>
          </Box>
        ) : (
          <AnimatePresence>
            {studentQuery.trim() && studentResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                style={{ position: 'absolute', zIndex: 50, maxWidth: '400px', width: '100%' }}
              >
                <Box
                  mt={1}
                  bg="white"
                  borderRadius="md"
                  boxShadow="lg"
                  border="1px"
                  borderColor="gray.200"
                  maxH="250px"
                  overflowY="auto"
                >
                  {studentResults.map((student) => (
                    <Box
                      key={student._id}
                      as={Link}
                      to={`${baseRoute}/students`}
                      onClick={(e) => {
                        e.preventDefault();
                        setStudentQuery('');
                        setStudentResults([]);
                        navigate(`${baseRoute}/students`);
                      }}
                      px={4}
                      py={3}
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                      borderBottom="1px"
                      borderColor="gray.100"
                      _hover={{ bg: 'blue.50', cursor: 'pointer' }}
                      textDecoration="none"
                    >
                      <Box>
                        <Text fontWeight="semibold" color="gray.800">
                          {student.name}
                        </Text>
                        <Text fontSize="xs" color="gray.500">
                          {student.email} • {student.studentID}
                        </Text>
                      </Box>
                      <IconButton
                        icon={<ArrowForwardIcon />}
                        size="xs"
                        variant="ghost"
                        colorScheme="blue"
                        aria-label="Open student details"
                      />
                    </Box>
                  ))}
                </Box>
              </motion.div>
            )}
            {studentQuery.trim() && !studentLoading && studentResults.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                style={{ position: 'absolute', zIndex: 50, maxWidth: '400px', width: '100%' }}
              >
                <Box
                  mt={1}
                  bg="white"
                  borderRadius="md"
                  boxShadow="lg"
                  border="1px"
                  borderColor="gray.200"
                  p={4}
                  textAlign="center"
                >
                  <Text fontSize="sm" color="gray.500">
                    No students found for &quot;{studentQuery}&quot;
                  </Text>
                </Box>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </Box>

       {/* Main Content */}
       <Box
         ml={isSidebarOpen ? { base: 0, lg: '260px' } : { base: 0, lg: '110px' }}
         minH="100vh"
         bg="gray.50"
         transition={{ marginLeft: { duration: 0.3, ease: "easeInOut" } }}
       >
         <Box
           as="main"
           p={{ base: 4, md: 6 }}
           maxW="1920px"
           mx="auto"
         >
           {/* Show dashboard title and cards only at index route */}
           {location.pathname === baseRoute && (
             <>
               {/* Dashboard Title */}
               <Text fontSize="3xl" fontWeight="bold" color="gray.800" mb={1}>
                 {user?.role} Dashboard
               </Text>
               <Text fontSize="md" color="gray.500" mb={6}>
                 Welcome back, {user?.name ? user.name : 'User'} 👋
               </Text>

               {/* Cards Grid */}
               <Grid
                 templateColumns={{
                   base: "1fr",
                   md: "repeat(2, 1fr)",
                   lg: "repeat(3, 1fr)",
                   xl: "repeat(4, 1fr)",
                 }}
                 gap={4}
                 mb={8}
               >
                 {filteredCards.map((card, index) => (
                   <motion.div
                     key={card.to}
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: index * 0.05 }}
                   >
                     <Box
                       as={Link}
                       to={card.to}
                       bg="white"
                       borderRadius="lg"
                       p={5}
                       boxShadow="sm"
                       border="1px"
                       borderColor="gray.200"
                       display="flex"
                       flexDir="column"
                       gap={3}
                       textDecoration="none"
                       position="relative"
                       overflow="hidden"
                       _hover={{
                         transform: 'translateY(-4px)',
                         boxShadow: 'lg',
                         borderColor: 'blue.300',
                       }}
                       transition="all 0.3s"
                     >
                       {isActive(card.to) && (
                         <Box
                           position="absolute"
                           left="0"
                           top="0"
                           bottom="0"
                           w="4px"
                           bg="blue.500"
                         />
                       )}
                       <HStack justify="space-between" align="start">
                         <Text fontSize="3xl">{card.icon}</Text>
                         <IconButton
                           as={Link}
                           to={card.to}
                           icon={<ArrowForwardIcon />}
                           size="sm"
                           variant="ghost"
                           colorScheme="blue"
                           aria-label="Go to section"
                           _hover={{ bg: 'blue.50' }}
                           onClick={(e) => e.stopPropagation()}
                         />
                       </HStack>
                       <Box>
                         <Text fontSize="lg" fontWeight="semibold" color="gray.800" mb={1}>
                           {card.label}
                         </Text>
                         <Text fontSize="sm" color="gray.500">
                           {card.desc}
                         </Text>
                       </Box>
                     </Box>
                   </motion.div>
                 ))}
               </Grid>
             </>
           )}

          {/* Render child pages (either dashboard cards or page content) */}
            {children}
          </Box>
       </Box>

      {/* Profile Modal */}
      {user && (
        <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} isCentered size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader
              fontFamily="Work sans"
              justifyContent="center"
              display="flex"
              paddingTop={7}
            >
              My Profile
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody
              display="flex"
              flexDir="column"
              alignItems="center"
              gap={3}
            >
              <Avatar size="xl" name={user.name} src={user.pic} />
              <Text fontSize="xl" fontWeight="bold">{user.name}</Text>
              <Text fontSize="md" color="gray.500">{user.role}</Text>
              <Text fontSize="sm" color="gray.400">{user.email}</Text>
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
    </>
  );
};

export default Navbar;