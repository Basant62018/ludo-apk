# LUDO LOOTO - Complete App Documentation

## 📱 App Overview

LUDO LOOTO is a comprehensive gaming platform that allows users to play Ludo games with real money. The app includes user authentication, wallet management, game room creation, and transaction history.

## 🏗️ App Architecture

### Frontend Structure
```
app/
├── _layout.tsx                 # Root layout with navigation stack
├── index.tsx                   # Redirect to login
├── auth/
│   ├── login.tsx              # User login with phone/password
│   ├── signup.tsx             # User registration with phone/name
│   └── verify-otp.tsx         # OTP verification after signup
├── (tabs)/
│   ├── _layout.tsx            # Tab navigation layout
│   ├── index.tsx              # Dashboard with balance & stats
│   ├── wallet.tsx             # Wallet management & transactions
│   ├── game.tsx               # Game rooms management
│   ├── history.tsx            # Transaction & game history
│   └── profile.tsx            # User profile & settings
└── profile/
    ├── account-settings.tsx   # Edit profile & change password
    ├── help-support.tsx       # Support & FAQ
    └── privacy-policy.tsx     # Privacy policy & security info
```

## 🗄️ Database Schema (MongoDB with Mongoose)

### User Schema
```javascript
const userSchema = {
  _id: ObjectId,
  name: String,
  phone: String (unique),
  password: String (hashed),
  balance: Number (default: 0),
  isVerified: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date,
  totalGames: Number (default: 0),
  totalWins: Number (default: 0),
  totalWinnings: Number (default: 0)
}
```

### GameRoom Schema
```javascript
const gameRoomSchema = {
  _id: ObjectId,
  roomId: String (unique, 8 characters),
  gameType: String (default: 'Ludo'),
  amount: Number,
  maxPlayers: Number,
  players: [{
    userId: ObjectId (ref: User),
    name: String,
    joinedAt: Date
  }],
  status: String (enum: ['waiting', 'playing', 'completed']),
  winner: ObjectId (ref: User),
  createdBy: ObjectId (ref: User),
  createdAt: Date,
  completedAt: Date
}
```

### Transaction Schema
```javascript
const transactionSchema = {
  _id: ObjectId,
  userId: ObjectId (ref: User),
  type: String (enum: ['deposit', 'withdrawal', 'game_win', 'game_loss']),
  amount: Number,
  description: String,
  status: String (enum: ['pending', 'completed', 'failed']),
  gameRoomId: ObjectId (ref: GameRoom, optional),
  upiId: String (for withdrawals),
  transactionId: String (unique),
  createdAt: Date,
  completedAt: Date
}
```

### OTP Schema
```javascript
const otpSchema = {
  _id: ObjectId,
  phone: String,
  otp: String,
  expiresAt: Date,
  isUsed: Boolean (default: false),
  createdAt: Date
}
```

## 🔌 Complete API Documentation

### 1. Authentication APIs

#### POST /api/auth/signup
**Used in:** `app/auth/signup.tsx`
**Purpose:** Register new user and send OTP
```javascript
// Request Body
{
  "name": "John Doe",
  "phone": "+919876543210"
}

// Response
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "phone": "+919876543210",
    "otpSent": true
  }
}

// Backend Logic:
// 1. Validate phone number format
// 2. Check if user already exists
// 3. Generate 6-digit OTP
// 4. Save OTP to database with 5-minute expiry
// 5. Send OTP via SMS service (Twilio/MSG91)
// 6. Return success response
```

#### POST /api/auth/verify-otp
**Used in:** `app/auth/verify-otp.tsx`
**Purpose:** Verify OTP and complete registration
```javascript
// Request Body
{
  "phone": "+919876543210",
  "otp": "123456",
  "password": "userpassword"
}

// Response
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "_id": "userId",
      "name": "John Doe",
      "phone": "+919876543210",
      "balance": 0
    },
    "token": "jwt_token_here"
  }
}

// Backend Logic:
// 1. Validate OTP against database
// 2. Check OTP expiry
// 3. Hash password using bcrypt
// 4. Create new user in database
// 5. Mark OTP as used
// 6. Generate JWT token
// 7. Return user data and token
```

#### POST /api/auth/login
**Used in:** `app/auth/login.tsx`
**Purpose:** User login with phone and password
```javascript
// Request Body
{
  "phone": "+919876543210",
  "password": "userpassword"
}

// Response
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "userId",
      "name": "John Doe",
      "phone": "+919876543210",
      "balance": 1250,
      "totalGames": 45,
      "totalWins": 28,
      "totalWinnings": 2350
    },
    "token": "jwt_token_here"
  }
}

// Backend Logic:
// 1. Find user by phone number
// 2. Compare password using bcrypt
// 3. Generate JWT token
// 4. Update last login timestamp
// 5. Return user data and token
```

#### POST /api/auth/resend-otp
**Used in:** `app/auth/verify-otp.tsx`
**Purpose:** Resend OTP for verification
```javascript
// Request Body
{
  "phone": "+919876543210"
}

// Response
{
  "success": true,
  "message": "OTP resent successfully"
}

// Backend Logic:
// 1. Invalidate previous OTP
// 2. Generate new 6-digit OTP
// 3. Save to database with 5-minute expiry
// 4. Send OTP via SMS service
// 5. Return success response
```

### 2. User Management APIs

#### GET /api/user/profile
**Used in:** `app/(tabs)/profile.tsx`, `app/(tabs)/index.tsx`
**Purpose:** Get user profile information
```javascript
// Headers: Authorization: Bearer <token>

// Response
{
  "success": true,
  "data": {
    "user": {
      "_id": "userId",
      "name": "John Doe",
      "phone": "+919876543210",
      "balance": 1250,
      "totalGames": 45,
      "totalWins": 28,
      "totalWinnings": 2350,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Find user by ID from token
// 3. Calculate user statistics
// 4. Return user profile data
```

#### PUT /api/user/profile
**Used in:** `app/profile/account-settings.tsx`
**Purpose:** Update user profile information
```javascript
// Headers: Authorization: Bearer <token>
// Request Body
{
  "name": "Updated Name"
}

// Response
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "_id": "userId",
      "name": "Updated Name",
      "phone": "+919876543210"
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Validate input data
// 3. Update user document in database
// 4. Return updated user data
```

#### PUT /api/user/change-password
**Used in:** `app/profile/account-settings.tsx`
**Purpose:** Change user password
```javascript
// Headers: Authorization: Bearer <token>
// Request Body
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}

// Response
{
  "success": true,
  "message": "Password changed successfully"
}

// Backend Logic:
// 1. Verify JWT token
// 2. Find user and verify current password
// 3. Hash new password using bcrypt
// 4. Update password in database
// 5. Return success response
```

### 3. Wallet Management APIs

#### GET /api/wallet/balance
**Used in:** `app/(tabs)/index.tsx`, `app/(tabs)/wallet.tsx`
**Purpose:** Get current wallet balance
```javascript
// Headers: Authorization: Bearer <token>

// Response
{
  "success": true,
  "data": {
    "balance": 1250,
    "lastUpdated": "2024-01-15T10:30:00Z"
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Find user by ID
// 3. Return current balance
```

#### POST /api/wallet/add-money
**Used in:** `app/(tabs)/index.tsx`, `app/(tabs)/wallet.tsx`
**Purpose:** Add money to wallet
```javascript
// Headers: Authorization: Bearer <token>
// Request Body
{
  "amount": 1000,
  "paymentMethod": "upi",
  "paymentId": "payment_gateway_id"
}

// Response
{
  "success": true,
  "message": "Money added successfully",
  "data": {
    "transaction": {
      "_id": "transactionId",
      "amount": 1000,
      "newBalance": 2250,
      "transactionId": "TXN123456789"
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Validate payment with payment gateway
// 3. Update user balance
// 4. Create transaction record
// 5. Return transaction details
```

#### POST /api/wallet/withdraw
**Used in:** `app/(tabs)/index.tsx`, `app/(tabs)/wallet.tsx`
**Purpose:** Withdraw money from wallet
```javascript
// Headers: Authorization: Bearer <token>
// Request Body
{
  "amount": 500,
  "upiId": "user@paytm"
}

// Response
{
  "success": true,
  "message": "Withdrawal request submitted",
  "data": {
    "transaction": {
      "_id": "transactionId",
      "amount": 500,
      "newBalance": 750,
      "transactionId": "TXN987654321",
      "status": "pending"
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Check sufficient balance
// 3. Validate minimum withdrawal amount
// 4. Deduct amount from user balance
// 5. Create withdrawal transaction
// 6. Queue for payment processing
// 7. Return transaction details
```

#### GET /api/wallet/transactions
**Used in:** `app/(tabs)/wallet.tsx`, `app/(tabs)/history.tsx`
**Purpose:** Get user transaction history
```javascript
// Headers: Authorization: Bearer <token>
// Query Parameters: ?page=1&limit=20&type=all

// Response
{
  "success": true,
  "data": {
    "transactions": [
      {
        "_id": "transactionId",
        "type": "deposit",
        "amount": 1000,
        "description": "Money Added",
        "status": "completed",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "pages": 3
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Build query based on filters
// 3. Paginate results
// 4. Return transaction history
```

### 4. Game Room APIs

#### GET /api/rooms
**Used in:** `app/(tabs)/game.tsx`
**Purpose:** Get all available game rooms
```javascript
// Headers: Authorization: Bearer <token>
// Query Parameters: ?status=all&page=1&limit=20

// Response
{
  "success": true,
  "data": {
    "rooms": [
      {
        "_id": "roomId",
        "roomId": "LK123456",
        "gameType": "Ludo",
        "amount": 500,
        "maxPlayers": 4,
        "players": [
          {
            "userId": "userId1",
            "name": "Player1",
            "joinedAt": "2024-01-15T10:30:00Z"
          }
        ],
        "status": "waiting",
        "createdBy": "userId1",
        "createdAt": "2024-01-15T10:30:00Z",
        "isJoined": true
      }
    ]
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Get all rooms with filters
// 3. Check if user is in each room
// 4. Return rooms with user participation status
```

#### POST /api/rooms/create
**Used in:** `app/(tabs)/game.tsx`
**Purpose:** Create new game room
```javascript
// Headers: Authorization: Bearer <token>
// Request Body
{
  "roomId": "LK123456",
  "gameType": "Ludo",
  "amount": 500,
  "maxPlayers": 4
}

// Response
{
  "success": true,
  "message": "Room created successfully",
  "data": {
    "room": {
      "_id": "roomId",
      "roomId": "LK123456",
      "gameType": "Ludo",
      "amount": 500,
      "maxPlayers": 4,
      "players": [
        {
          "userId": "userId",
          "name": "Creator Name",
          "joinedAt": "2024-01-15T10:30:00Z"
        }
      ],
      "status": "waiting",
      "createdBy": "userId",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Check if room ID already exists
// 3. Validate user has sufficient balance
// 4. Create room with creator as first player
// 5. Return room details
```

#### POST /api/rooms/:roomId/join
**Used in:** `app/(tabs)/game.tsx`
**Purpose:** Join existing game room
```javascript
// Headers: Authorization: Bearer <token>
// URL Parameter: roomId

// Response
{
  "success": true,
  "message": "Joined room successfully",
  "data": {
    "room": {
      "_id": "roomId",
      "roomId": "LK123456",
      "players": [
        {
          "userId": "userId1",
          "name": "Creator",
          "joinedAt": "2024-01-15T10:30:00Z"
        },
        {
          "userId": "userId2",
          "name": "New Player",
          "joinedAt": "2024-01-15T10:35:00Z"
        }
      ]
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Find room by roomId
// 3. Check room capacity and status
// 4. Check if user already in room
// 5. Validate user has sufficient balance
// 6. Add user to room players
// 7. Start game if room is full
// 8. Return updated room data
```

#### PUT /api/rooms/:roomId/start
**Used in:** Automatically triggered when room is full
**Purpose:** Start the game when room reaches max players
```javascript
// Headers: Authorization: Bearer <token>
// URL Parameter: roomId

// Response
{
  "success": true,
  "message": "Game started successfully",
  "data": {
    "room": {
      "_id": "roomId",
      "status": "playing",
      "startedAt": "2024-01-15T10:40:00Z"
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Check if user is room creator or admin
// 3. Validate all players have sufficient balance
// 4. Deduct entry amount from all players
// 5. Update room status to 'playing'
// 6. Create game transactions for all players
// 7. Return updated room status
```

#### PUT /api/rooms/:roomId/declare-winner
**Used in:** `app/(tabs)/game.tsx`
**Purpose:** Declare winner and distribute winnings
```javascript
// Headers: Authorization: Bearer <token>
// URL Parameter: roomId
// Request Body
{
  "winnerId": "userId"
}

// Response
{
  "success": true,
  "message": "Winner declared successfully",
  "data": {
    "room": {
      "_id": "roomId",
      "status": "completed",
      "winner": "userId",
      "completedAt": "2024-01-15T11:00:00Z"
    },
    "winnings": {
      "amount": 1800,
      "newBalance": 3050
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Check if user is in the room
// 3. Validate room is in 'playing' status
// 4. Calculate total winnings (entry amount * players - platform fee)
// 5. Add winnings to winner's balance
// 6. Update room status to 'completed'
// 7. Create win/loss transactions for all players
// 8. Update user statistics
// 9. Return completion details
```

#### GET /api/rooms/my-rooms
**Used in:** `app/(tabs)/game.tsx`
**Purpose:** Get rooms where user is participating
```javascript
// Headers: Authorization: Bearer <token>
// Query Parameters: ?status=all

// Response
{
  "success": true,
  "data": {
    "rooms": [
      {
        "_id": "roomId",
        "roomId": "LK123456",
        "gameType": "Ludo",
        "amount": 500,
        "status": "waiting",
        "players": [...],
        "isCreator": true
      }
    ]
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Find all rooms where user is a player
// 3. Add creator flag for each room
// 4. Filter by status if provided
// 5. Return user's rooms
```

### 5. Transaction History APIs

#### GET /api/transactions/history
**Used in:** `app/(tabs)/history.tsx`
**Purpose:** Get complete transaction history with filters
```javascript
// Headers: Authorization: Bearer <token>
// Query Parameters: ?type=all&page=1&limit=20

// Response
{
  "success": true,
  "data": {
    "transactions": [
      {
        "_id": "transactionId",
        "type": "game_win",
        "amount": 500,
        "description": "Game Won",
        "gameRoomId": "roomId",
        "roomCode": "LK123456",
        "status": "completed",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "summary": {
      "totalDeposits": 5000,
      "totalWithdrawals": 1000,
      "totalGameWinnings": 2350,
      "totalGameLosses": 1500
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Build query with filters (type, date range)
// 3. Populate game room details for game transactions
// 4. Calculate summary statistics
// 5. Paginate results
// 6. Return transaction history
```

#### GET /api/transactions/:transactionId
**Used in:** Transaction detail views (if implemented)
**Purpose:** Get specific transaction details
```javascript
// Headers: Authorization: Bearer <token>
// URL Parameter: transactionId

// Response
{
  "success": true,
  "data": {
    "transaction": {
      "_id": "transactionId",
      "type": "withdrawal",
      "amount": 500,
      "description": "Withdrawal to Bank",
      "status": "completed",
      "upiId": "user@paytm",
      "transactionId": "TXN987654321",
      "createdAt": "2024-01-15T10:30:00Z",
      "completedAt": "2024-01-15T12:30:00Z"
    }
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Find transaction by ID
// 3. Verify transaction belongs to user
// 4. Return transaction details
```

### 6. Dashboard APIs

#### GET /api/dashboard/stats
**Used in:** `app/(tabs)/index.tsx`
**Purpose:** Get dashboard statistics and recent activity
```javascript
// Headers: Authorization: Bearer <token>

// Response
{
  "success": true,
  "data": {
    "balance": 1250,
    "stats": {
      "totalGames": 45,
      "totalWins": 28,
      "winRate": 62,
      "totalWinnings": 2350
    },
    "recentActivity": [
      {
        "_id": "activityId",
        "type": "game_win",
        "amount": 500,
        "description": "Game Won",
        "roomId": "LK123456",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Get user's current balance
// 3. Calculate game statistics
// 4. Get recent transactions (last 5)
// 5. Return dashboard data
```

### 7. Payment Integration APIs

#### POST /api/payments/create-order
**Used in:** Payment gateway integration
**Purpose:** Create payment order for adding money
```javascript
// Headers: Authorization: Bearer <token>
// Request Body
{
  "amount": 1000,
  "currency": "INR"
}

// Response
{
  "success": true,
  "data": {
    "orderId": "order_payment_gateway_id",
    "amount": 1000,
    "currency": "INR",
    "key": "payment_gateway_key"
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Create order with payment gateway (Razorpay/Paytm)
// 3. Store order details temporarily
// 4. Return payment gateway order details
```

#### POST /api/payments/verify
**Used in:** Payment gateway callback
**Purpose:** Verify payment and update wallet
```javascript
// Request Body
{
  "orderId": "order_payment_gateway_id",
  "paymentId": "payment_gateway_payment_id",
  "signature": "payment_gateway_signature"
}

// Response
{
  "success": true,
  "message": "Payment verified and wallet updated",
  "data": {
    "transaction": {
      "_id": "transactionId",
      "amount": 1000,
      "newBalance": 2250
    }
  }
}

// Backend Logic:
// 1. Verify payment signature with gateway
// 2. Find associated order
// 3. Update user balance
// 4. Create transaction record
// 5. Send confirmation notification
// 6. Return success response
```

### 8. Notification APIs

#### GET /api/notifications
**Used in:** Future notification feature
**Purpose:** Get user notifications
```javascript
// Headers: Authorization: Bearer <token>

// Response
{
  "success": true,
  "data": {
    "notifications": [
      {
        "_id": "notificationId",
        "title": "Game Won!",
        "message": "You won ₹500 in room LK123456",
        "type": "game_win",
        "isRead": false,
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "unreadCount": 3
  }
}

// Backend Logic:
// 1. Verify JWT token
// 2. Get user notifications
// 3. Count unread notifications
// 4. Return notifications data
```

#### PUT /api/notifications/:notificationId/read
**Used in:** Future notification feature
**Purpose:** Mark notification as read
```javascript
// Headers: Authorization: Bearer <token>
// URL Parameter: notificationId

// Response
{
  "success": true,
  "message": "Notification marked as read"
}

// Backend Logic:
// 1. Verify JWT token
// 2. Find notification by ID
// 3. Verify notification belongs to user
// 4. Mark as read
// 5. Return success response
```

## 🔧 Backend Implementation Guide

### 1. Project Setup
```bash
mkdir ludo-looto-backend
cd ludo-looto-backend
npm init -y
npm install express mongoose bcryptjs jsonwebtoken cors dotenv helmet morgan
npm install -D nodemon @types/node typescript ts-node
```

### 2. Environment Variables (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ludo-looto
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
SMS_API_KEY=your_sms_service_api_key
SMS_API_SECRET=your_sms_service_secret
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
PLATFORM_FEE_PERCENTAGE=10
```

### 3. Server Structure
```
backend/
├── src/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── walletController.js
│   │   ├── roomController.js
│   │   └── transactionController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── GameRoom.js
│   │   ├── Transaction.js
│   │   └── OTP.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── validation.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── user.js
│   │   ├── wallet.js
│   │   ├── rooms.js
│   │   └── transactions.js
│   ├── services/
│   │   ├── smsService.js
│   │   ├── paymentService.js
│   │   └── notificationService.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── constants.js
│   └── app.js
├── package.json
└── server.js
```

### 4. Key Middleware Functions

#### Authentication Middleware
```javascript
// middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};
```

### 5. Critical Business Logic

#### Room Management Logic
- **Room Creation**: Validate unique room ID, check user balance
- **Joining Rooms**: Verify capacity, prevent duplicate joins
- **Game Start**: Auto-start when room is full, deduct entry fees
- **Winner Declaration**: Distribute winnings, update statistics

#### Wallet Management Logic
- **Add Money**: Integrate with payment gateway, verify payments
- **Withdrawals**: Validate balance, queue for processing
- **Balance Updates**: Atomic operations to prevent race conditions

#### Security Measures
- **Password Hashing**: Use bcrypt with salt rounds
- **JWT Tokens**: Secure token generation and validation
- **Input Validation**: Sanitize all user inputs
- **Rate Limiting**: Prevent API abuse

## 📱 App Flow Explanation

### 1. Authentication Flow
1. **Signup** (`app/auth/signup.tsx`)
   - User enters name and phone
   - API: `POST /api/auth/signup`
   - OTP sent to phone number

2. **OTP Verification** (`app/auth/verify-otp.tsx`)
   - User enters 6-digit OTP
   - API: `POST /api/auth/verify-otp`
   - Account created, JWT token issued

3. **Login** (`app/auth/login.tsx`)
   - User enters phone and password
   - API: `POST /api/auth/login`
   - JWT token issued for session

### 2. Dashboard Flow
1. **Dashboard** (`app/(tabs)/index.tsx`)
   - API: `GET /api/dashboard/stats`
   - Shows balance, stats, recent activity
   - Quick actions for add money/withdraw

### 3. Wallet Management Flow
1. **Wallet View** (`app/(tabs)/wallet.tsx`)
   - API: `GET /api/wallet/balance`
   - API: `GET /api/wallet/transactions`
   - Shows balance and transaction history

2. **Add Money**
   - API: `POST /api/payments/create-order`
   - Payment gateway integration
   - API: `POST /api/payments/verify`
   - Balance updated

3. **Withdraw Money**
   - API: `POST /api/wallet/withdraw`
   - UPI ID validation
   - Withdrawal queued for processing

### 4. Game Room Flow
1. **Room Listing** (`app/(tabs)/game.tsx`)
   - API: `GET /api/rooms`
   - Shows all available rooms
   - User's participation status

2. **Create Room**
   - API: `POST /api/rooms/create`
   - Room created with unique ID
   - Creator automatically joined

3. **Join Room**
   - API: `POST /api/rooms/:roomId/join`
   - User added to room
   - Game starts when full

4. **Declare Winner**
   - API: `PUT /api/rooms/:roomId/declare-winner`
   - Winnings distributed
   - Room marked as completed

### 5. Profile Management Flow
1. **Profile View** (`app/(tabs)/profile.tsx`)
   - API: `GET /api/user/profile`
   - Shows user stats and info

2. **Account Settings** (`app/profile/account-settings.tsx`)
   - API: `PUT /api/user/profile`
   - API: `PUT /api/user/change-password`
   - Profile updates and password changes

## 🔒 Security Implementation

### 1. Authentication Security
- JWT tokens with expiration
- Password hashing with bcrypt
- Phone number verification via OTP
- Session management

### 2. Transaction Security
- Atomic database operations
- Payment gateway integration
- Transaction verification
- Balance validation before operations

### 3. API Security
- Rate limiting on sensitive endpoints
- Input validation and sanitization
- CORS configuration
- Helmet for security headers

## 🚀 Deployment Considerations

### 1. Database Indexes
```javascript
// User collection indexes
db.users.createIndex({ phone: 1 }, { unique: true })
db.users.createIndex({ createdAt: -1 })

// GameRoom collection indexes
db.gamerooms.createIndex({ roomId: 1 }, { unique: true })
db.gamerooms.createIndex({ status: 1 })
db.gamerooms.createIndex({ createdAt: -1 })

// Transaction collection indexes
db.transactions.createIndex({ userId: 1, createdAt: -1 })
db.transactions.createIndex({ type: 1 })
db.transactions.createIndex({ status: 1 })
```

### 2. Error Handling
- Global error handler middleware
- Proper HTTP status codes
- User-friendly error messages
- Logging for debugging

### 3. Performance Optimization
- Database query optimization
- Caching for frequently accessed data
- Pagination for large datasets
- Connection pooling

## 📊 API Response Format

All APIs follow consistent response format:
```javascript
// Success Response
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}

// Error Response
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error for debugging"
}
```

## 🔄 Real-time Features (Future Enhancement)

### WebSocket Events
- Room updates when players join/leave
- Game state synchronization
- Live notifications
- Balance updates

### Implementation
```javascript
// Socket events to implement
socket.on('room:join', handleRoomJoin);
socket.on('room:leave', handleRoomLeave);
socket.on('game:start', handleGameStart);
socket.on('game:move', handleGameMove);
socket.on('game:complete', handleGameComplete);
```

## 🧪 Testing Strategy

### 1. Unit Tests
- Model validation
- Controller logic
- Utility functions

### 2. Integration Tests
- API endpoint testing
- Database operations
- Payment gateway integration

### 3. Load Testing
- Concurrent user handling
- Database performance
- Payment processing

## 📈 Monitoring & Analytics

### 1. Key Metrics
- User registration rate
- Game completion rate
- Transaction success rate
- Average session duration

### 2. Logging
- API request/response logging
- Error tracking
- Performance monitoring
- Security event logging

This comprehensive documentation covers every aspect of the LUDO LOOTO app, from frontend screens to backend APIs, ensuring a complete understanding for full-stack development.