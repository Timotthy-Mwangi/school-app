import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { login } from '../redux/features/authSlice';
import { useDispatch } from 'react-redux';
import {
  Box,
  Button,
  Input,
  FormControl,
  FormLabel,
  Heading,
  VStack,
  useToast,
  Text,
  Link,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';

const MotionBox = motion.create(Box);
const MotionHeading = motion.create(Heading);

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const loginHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/login`, { email, password });
      const user = await response.data;

      toast({
        title: 'Login Successful',
        status: 'success',
        duration: 4000,
        isClosable: true,
        position: 'top-right',
      });

      dispatch(login(user));

      if (user.role === 'Admin' || user.role === 'Director/Principle') navigate('/admin-dashboard');
      else if (user.role === 'Accountant' || user.role === 'Teacher' || user.role === 'Secretary') navigate('/staff-dashboard');
      else if (user.role === 'Librarian') navigate('/librarian-dashboard');
      else navigate('/login'); // Fallback for unknown roles
    } catch (err) {
      toast({
        title: 'Login Failed',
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
      <MotionBox 
        w="full"
        maxW="md"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
        bg="white"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <MotionHeading 
          as="h2"
          size="lg"
          textAlign="center"
          mb={6}
          color="teal.500"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          School Management Login
        </MotionHeading>

        <form onSubmit={loginHandler}>
          <VStack spacing={4} align="stretch">
            <FormControl id="email">
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                isDisabled={loading}
              />
            </FormControl>

            <FormControl id="password">
              <FormLabel>Password</FormLabel>
              <Input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                isDisabled={loading}
              />
            </FormControl>

            <Button
              type="submit"
              colorScheme="teal"
              w="full"
              isLoading={loading}
              loadingText="Logging in"
            >
              Login
            </Button>
            <Text textAlign="center" fontSize="sm" color="gray.600">
              Don&apos;t have an account?{' '}
              <Link href="/register" color="teal.500">
                Register here
              </Link>
            </Text>
          </VStack>
        </form>
      </MotionBox>
    </Box>
  );
};

export default Login;