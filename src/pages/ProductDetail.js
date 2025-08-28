import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Chip,
  Divider
} from '@mui/material';
import { fetchProductById } from '../store/slices/productSlice';
import { createOrder } from '../store/slices/orderSlice';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentProduct: product, loading: productLoading, error: productError } = useSelector((state) => state.products);
  const { loading: orderLoading, error: orderError } = useSelector((state) => state.orders);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [quantity, setQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState('');

  useEffect(() => {
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  const handleQuantityChange = (event) => {
    const value = Math.max(1, Math.min(product?.quantity || 1, parseInt(event.target.value) || 1));
    setQuantity(value);
  };

  const handleOrder = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user.role !== 'consumer') {
      alert('Only consumers can place orders');
      return;
    }

    try {
      await dispatch(createOrder({
        productId: product.id,
        quantity,
        deliveryAddress
      })).unwrap();
      navigate('/orders');
    } catch (error) {
      // Error is handled by the Redux state
    }
  };

  if (productLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (productError) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{productError}</Alert>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="info">Product not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={4}>
        {/* Product Image */}
        <Grid item xs={12} md={6}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: '100%'
            }}
          >
            <Box
              component="img"
              src={product.image || '/images/tomato-placeholder.jpg'}
              alt={product.name}
              sx={{
                width: '100%',
                height: 'auto',
                borderRadius: 1
              }}
            />
          </Paper>
        </Grid>

        {/* Product Details */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              {product.name}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5" color="primary" sx={{ mr: 2 }}>
                ₹{product.price}/{product.unit}
              </Typography>
              <Chip
                label={`Grade ${product.grade}`}
                color={
                  product.grade === 'A' ? 'success' :
                  product.grade === 'B' ? 'primary' : 'default'
                }
              />
            </Box>

            <Typography variant="body1" paragraph>
              {product.description}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Available Quantity
                </Typography>
                <Typography variant="body1">
                  {product.quantity} {product.unit}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Harvest Date
                </Typography>
                <Typography variant="body1">
                  {new Date(product.harvestDate).toLocaleDateString()}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Expiry Date
                </Typography>
                <Typography variant="body1">
                  {new Date(product.expiryDate).toLocaleDateString()}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                  {product.status.replace('_', ' ')}
                </Typography>
              </Grid>
            </Grid>

            {isAuthenticated && user.role === 'consumer' && (
              <>
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Place Order
                  </Typography>

                  {orderError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {orderError}
                    </Alert>
                  )}

                  <TextField
                    fullWidth
                    label="Quantity"
                    type="number"
                    value={quantity}
                    onChange={handleQuantityChange}
                    inputProps={{
                      min: 1,
                      max: product.quantity
                    }}
                    sx={{ mb: 2 }}
                  />

                  <TextField
                    fullWidth
                    label="Delivery Address"
                    multiline
                    rows={3}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    sx={{ mb: 2 }}
                  />

                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    fullWidth
                    onClick={handleOrder}
                    disabled={orderLoading || !deliveryAddress || quantity > product.quantity}
                  >
                    {orderLoading ? 'Placing Order...' : 'Place Order'}
                  </Button>
                </Box>
              </>
            )}

            {!isAuthenticated && (
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  Please login to place an order
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => navigate('/login')}
                >
                  Login
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ProductDetail; 