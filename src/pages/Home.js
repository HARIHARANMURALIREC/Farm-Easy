import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia
} from '@mui/material';
import {
  Agriculture,
  ShoppingCart,
  LocalShipping,
  Security
} from '@mui/icons-material';

const features = [
  {
    icon: <Agriculture sx={{ fontSize: 40 }} />,
    title: 'Direct Farm-to-Consumer',
    description: 'Connect directly with farmers and get fresh tomatoes delivered to your doorstep.'
  },
  {
    icon: <ShoppingCart sx={{ fontSize: 40 }} />,
    title: 'Easy Ordering',
    description: 'Browse through available products and place orders with just a few clicks.'
  },
  {
    icon: <LocalShipping sx={{ fontSize: 40 }} />,
    title: 'Efficient Logistics',
    description: 'Professional logistics providers ensure timely and safe delivery of your products.'
  },
  {
    icon: <Security sx={{ fontSize: 40 }} />,
    title: 'Secure Transactions',
    description: 'Safe and secure payment processing for all your transactions.'
  }
];

const Home = () => {
  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          py: 8,
          mb: 6
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" component="h1" gutterBottom>
                Fresh Tomatoes,
                <br />
                Direct from Farmers
              </Typography>
              <Typography variant="h5" paragraph>
                Connect with local farmers and get fresh, high-quality tomatoes delivered to your doorstep.
              </Typography>
              <Button
                component={RouterLink}
                to="/products"
                variant="contained"
                color="secondary"
                size="large"
                sx={{ mt: 2 }}
              >
                Browse Products
              </Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                component="img"
                src="/images/hero-image.jpg"
                alt="Fresh tomatoes"
                sx={{
                  width: '100%',
                  height: 'auto',
                  borderRadius: 2,
                  boxShadow: 3
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Typography variant="h3" component="h2" align="center" gutterBottom>
          Why Choose FramEasy?
        </Typography>
        <Grid container spacing={4} sx={{ mt: 2 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  p: 2
                }}
              >
                <Box sx={{ color: 'primary.main', mb: 2 }}>
                  {feature.icon}
                </Box>
                <CardContent>
                  <Typography variant="h6" component="h3" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          bgcolor: 'grey.100',
          py: 8
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h4" component="h2" align="center" gutterBottom>
            Ready to Get Started?
          </Typography>
          <Typography variant="h6" align="center" color="text.secondary" paragraph>
            Join our platform today and experience the future of tomato supply chain management.
          </Typography>
          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              color="primary"
              size="large"
              sx={{ mr: 2 }}
            >
              Sign Up Now
            </Button>
            <Button
              component={RouterLink}
              to="/login"
              variant="outlined"
              color="primary"
              size="large"
            >
              Login
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;

 