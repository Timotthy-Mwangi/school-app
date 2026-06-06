import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { register } from '../redux/features/authSlice';
import { useDispatch } from 'react-redux';
import {
  Box,
  Button,
  Input,
  FormControl,
  FormLabel,
  Heading,
  VStack,
  Select,
  useToast,
  Text,
  Link,
} from '@chakra-ui/react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Teacher');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const registerHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/register`, {
        name,
        email,
        password,
        role,
      });
      const user = await response.data;

      toast({
        title: 'Registration Successful',
        status: 'success',
        duration: 4000,
        isClosable: true,
        position: 'top-right',
      });

      dispatch(register(user));

      if (user.role === 'Admin' || user.role === 'Director/Principle') navigate('/admin-dashboard');
      else if (user.role === 'Accountant' || user.role === 'Teacher' || user.role === 'Secretary') navigate('/staff-dashboard');
      else if (user.role === 'Librarian') navigate('/librarian-dashboard');
      else navigate('/login'); // Fallback for unknown roles
    } catch (err) {
      toast({
        title: 'Registration Failed',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      h="100vh"
      bg="gray.100"
      p={4}
    >
      <Box
        w="full"
        maxW="md"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
        bg="white"
      >
        <Heading
          as="h2"
          size="lg"
          textAlign="center"
          mb={6}
          color="teal.500"
        >
          School Management Register
        </Heading>

        <form onSubmit={registerHandler}>
          <VStack spacing={4} align="stretch">
            <FormControl id="name">
              <FormLabel>Full Name</FormLabel>
              <Input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                isDisabled={loading}
                required
              />
            </FormControl>

            <FormControl id="email">
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                isDisabled={loading}
                required
              />
            </FormControl>

            <FormControl id="password">
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                isDisabled={loading}
                required
              />
            </FormControl>

            <FormControl id="role">
              <FormLabel>Role</FormLabel>
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                isDisabled={loading}
              >
                <option value="Admin">Admin</option>
                <option value="Accountant">Accountant/Finance</option>
                <option value="Librarian">Librarian</option>
                <option value="Teacher">Teacher</option>
                <option value="Director/Principle">Director/Principle</option>
                <option value="Secretary">Secretary</option>
              </Select>
            </FormControl>

            <Button
              type="submit"
              colorScheme="teal"
              w="full"
              isLoading={loading}
              loadingText="Registering"
            >
              Register
            </Button>

            <Text textAlign="center" fontSize="sm">
              Already have an account? <Link color="teal.500" href="/login">Login</Link>
            </Text>
          </VStack>
        </form>
      </Box>
    </Box>
  );
};

export default Register;
