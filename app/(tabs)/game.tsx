// 3 players number of players

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Share,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  Plus,
  Share2,
  Trophy,
  Clock,
  Users,
  X,
  Copy,
  Gamepad2,
  Check,
  LogIn,
  ChevronDown,
  Crown,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { apiService, GameRoom as ApiGameRoom } from '@/services/api';
import LoadingScreen from '@/components/LoadingScreen';
import { useFocusEffect } from '@react-navigation/native';

interface Player {
  userId: {
    _id: string;
    name: string;
  };
  name: string;
  joinedAt: string;
}

interface GameRoom extends ApiGameRoom {
  createdAtFormatted?: string;
}

export default function Game() {
  const { user, updateUser, refreshUserData } = useAuth();
  const [rooms, setRooms] = useState<GameRoom[]>([]);
  const [myRooms, setMyRooms] = useState<GameRoom[]>([]);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [showDeclareWinner, setShowDeclareWinner] = useState(false);
  const [showPlayerDropdown, setShowPlayerDropdown] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<GameRoom | null>(null);
  const [roomAmount, setRoomAmount] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [maxPlayers, setMaxPlayers] = useState('4');
  const [selectedGame, setSelectedGame] = useState('Ludo');
  const [selectedWinner, setSelectedWinner] = useState<Player | null>(null);
  const [copiedRoomId, setCopiedRoomId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [isJoiningRoom, setIsJoiningRoom] = useState<string | null>(null);
  const [isDeclaringWinner, setIsDeclaringWinner] = useState(false);

  const availableGames = [
    { id: 'ludo', name: 'Ludo', icon: Gamepad2 },
    { id: 'snakes', name: 'Snakes & Ladders', icon: Gamepad2 },
    { id: 'carrom', name: 'Carrom', icon: Gamepad2 },
  ];

  useEffect(() => {
    loadRoomsData();
  }, []);

  // Auto-refresh when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadRoomsData();
      refreshUserData();
    }, [])
  );
  const loadRoomsData = async () => {
    try {
      const [roomsResponse, myRoomsResponse] = await Promise.all([
        apiService.getRooms('all', 1, 50),
        apiService.getMyRooms('all')
      ]);

      if (roomsResponse.success && roomsResponse.data) {
        const formattedRooms = roomsResponse.data.data.map(room => ({
          ...room,
          createdAtFormatted: formatTimeAgo(room.createdAt)
        }));
        setRooms(formattedRooms);
      }

      if (myRoomsResponse.success && myRoomsResponse.data) {
        const formattedMyRooms = myRoomsResponse.data.rooms.map(room => ({
          ...room,
          createdAtFormatted: formatTimeAgo(room.createdAt)
        }));
        setMyRooms(formattedMyRooms);
      }
    } catch (error) {
      console.error('Failed to load rooms data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await Promise.all([
      loadRoomsData(),
      refreshUserData()
    ]);
    setIsRefreshing(false);
  }, []);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const maskRoomCode = (roomCode: string) => {
    if (roomCode.length <= 2) return roomCode;
    const prefix = roomCode.substring(0, 2);
    const masked = '*'.repeat(roomCode.length - 2);
    return prefix + masked;
  };

  const handleCreateRoom = async () => {
    if (!roomCode.trim()) {
      Alert.alert('Error', 'Please enter a room code');
      return;
    }

    const amountNum = parseInt(roomAmount);
    if (!roomAmount || amountNum < 10 || amountNum > 10000) {
      Alert.alert('Error', 'Please enter a valid amount between ₹10 and ₹10,000');
      return;
    }

    if (amountNum > (user?.balance || 0)) {
      Alert.alert('Error', 'Insufficient balance to create room');
      return;
    }

    setIsCreatingRoom(true);

    try {
      const response = await apiService.createRoom(selectedGame, amountNum, parseInt(maxPlayers), roomCode.trim());

      if (response.success && response.data) {
        setShowCreateRoom(false);
        setRoomAmount('');
        setRoomCode('');
        setMaxPlayers('4');
        setSelectedGame('Ludo');

        // Auto-refresh data after room creation
        await Promise.all([
          loadRoomsData(),
          refreshUserData()
        ]);

        Alert.alert(
          'Room Created!',
          `Room ${response.data.room.roomId} created successfully!\n\nYour entry fee of ₹${amountNum} has been deducted.\n\nShare this room code with friends to invite them.`,
          [
            { text: 'Share Room', onPress: () => handleShareRoom(response.data.room.roomId) },
            { text: 'OK' }
          ]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to create room');
      }
    } catch (error) {
      console.error('Create room error:', error);
      Alert.alert('Error', 'Network error. Please check your connection.');
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const handleJoinRoom = async (room: GameRoom) => {
    // Strict validation before joining
    if (room.status !== 'waiting') {
      Alert.alert('Error', 'Cannot join room - game has already started or ended');
      return;
    }

    // Check if room is full based on actual players array length
    if (room.players && room.players.length >= room.maxPlayers) {
      Alert.alert('Error', 'Room is full!');
      return;
    }

    if (room.isJoined) {
      Alert.alert('Error', 'You are already in this room!');
      return;
    }

    if (room.amount > (user?.balance || 0)) {
      Alert.alert('Error', 'Insufficient balance to join room');
      return;
    }

    setIsJoiningRoom(room._id);

    try {
      const response = await apiService.joinRoom(room.roomId);

      if (response.success) {
        // Auto-refresh data after joining room
        await Promise.all([
          loadRoomsData(),
          refreshUserData()
        ]);

        Alert.alert('Success', response.message || 'Joined room successfully!');
      } else {
        Alert.alert('Error', response.message || 'Failed to join room');
      }
    } catch (error) {
      console.error('Join room error:', error);
      Alert.alert('Error', 'Network error. Please check your connection.');
    } finally {
      setIsJoiningRoom(null);
    }
  };

  const handleCopyRoomId = async (roomId: string) => {
    try {
      await Clipboard.setStringAsync(roomId);
      setCopiedRoomId(roomId);
      setTimeout(() => setCopiedRoomId(null), 2000);
    } catch (error) {
      console.error('Failed to copy room ID:', error);
    }
  };

  const handleShareRoom = async (roomId: string) => {
    try {
      await Share.share({
        message: `🎮 Join my Ludo room on LUDO LOOTO!\n\nRoom Code: ${roomId}\nEntry Amount: Check the app\n\nDownload LUDO LOOTO and enter this room code to play!`,
        title: 'Join my Ludo Room',
      });
    } catch (error) {
      console.error('Error sharing room:', error);
    }
  };

  const handleRoomPress = (room: GameRoom) => {
    // Allow declaring winner if:
    // 1. Room is in playing status
    // 2. User is joined in the room (any player can declare winner)
    // 3. Room has players to choose from
    if (room.status === 'playing' && room.isJoined && room.players && room.players.length > 0) {
      setSelectedRoom(room);
      setSelectedWinner(null);
      setShowPlayerDropdown(false);
      setShowDeclareWinner(true);
    } else if (room.status === 'waiting' && room.isCreator) {
      // If it's a waiting room and user is creator, show room details
      Alert.alert(
        'Room Details',
        `Room Code: ${room.roomId}\nEntry Amount: ₹${room.amount}\nPlayers: ${room.players?.length || 0}/${room.maxPlayers}\n\nWaiting for more players to join...`,
        [
          { text: 'Share Room', onPress: () => handleShareRoom(room.roomId) },
          { text: 'OK' }
        ]
      );
    } else if (room.status === 'completed') {
      // Show completed game details
      const winnerName = room.winner?.name || 'Unknown';
      const isUserWinner = room.winner?._id === user?._id;

      Alert.alert(
        'Game Completed',
        `Winner: ${winnerName}${isUserWinner ? ' (You!)' : ''}\nPrize: ₹${room.winnerAmount?.toLocaleString() || 'N/A'}\nCompleted: ${room.completedAt ? new Date(room.completedAt).toLocaleDateString() : 'N/A'}`,
        [{ text: 'OK' }]
      );
    }
  };


  const handleDeclareWinner = async () => {
    if (!selectedRoom || !selectedWinner) return;

    // Confirm winner declaration
    Alert.alert(
      'Confirm Winner',
      `Are you sure you want to declare ${selectedWinner.name} as the winner?\n\nThis action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'default',
          onPress: () => confirmDeclareWinner()
        }
      ]
    );
  };

  const confirmDeclareWinner = async () => {
    if (!selectedRoom || !selectedWinner) return;

    setIsDeclaringWinner(true);

    try {
      const response = await apiService.declareWinner(selectedRoom.roomId, selectedWinner.userId._id);

      if (response.success) {
        setShowDeclareWinner(false);
        setSelectedWinner(null);
        setSelectedRoom(null);
        setShowPlayerDropdown(false);

        // Auto-refresh data after declaring winner
        await Promise.all([
          loadRoomsData(),
          refreshUserData()
        ]);

        // Check if current user is the winner
        const isCurrentUserWinner = selectedWinner.userId._id === user?._id;

        if (isCurrentUserWinner && response.data?.winnings) {
          Alert.alert(
            '🎉 Congratulations!',
            `You won ₹${response.data.winnings.amount.toLocaleString()}!\n\nThe amount has been added to your wallet.`,
            [{ text: 'Awesome!' }]
          );
        } else if (response.data?.winnings) {
          Alert.alert(
            'Winner Declared!',
            `${selectedWinner.name} won ₹${response.data.winnings.amount.toLocaleString()}!\n\nGame completed successfully.`,
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert(
            'Winner Declared!',
            `${selectedWinner.name} has been declared the winner!\n\nGame completed successfully.`,
            [{ text: 'OK' }]
          );
        }
      } else {
        Alert.alert('Error', response.message || 'Failed to declare winner');
      }
    } catch (error) {
      console.error('Declare winner error:', error);
      Alert.alert('Error', 'Network error. Please check your connection.');
    } finally {
      setIsDeclaringWinner(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return '#F59E0B';
      case 'playing': return '#2563EB';
      case 'completed': return '#10B981';
      case 'cancelled': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'waiting': return 'Waiting';
      case 'playing': return 'Playing';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const shouldShowJoinButton = (room: GameRoom) => {
    return room.status === 'waiting' &&
      !room.isJoined &&
      room.players &&
      room.players.length < room.maxPlayers;
  };

  const shouldShowShareButton = (room: GameRoom) => {
    return room.status === 'waiting' &&
      room.isJoined &&
      room.players &&
      room.players.length < room.maxPlayers;
  };

  const shouldShowWinnerButton = (room: GameRoom) => {
    return room.status === 'playing' && room.isJoined;
  };

  const shouldShowJoinedBadge = (room: GameRoom) => {
    return room.isJoined && room.status !== 'completed';
  };
  if (isLoading) {
    return (
      <LoadingScreen
        message="Loading game rooms..."
        showLogo={false}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#2563EB']}
            tintColor="#2563EB"
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Game Rooms</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateRoom(true)}
          >
            <Plus size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          {rooms.length > 0 ? (
            rooms.map((room) => (
              <TouchableOpacity
                key={room._id}
                style={[
                  styles.roomCard,
                  room.status === 'playing' && room.isJoined && styles.playingRoomCard
                ]}
                onPress={() => handleRoomPress(room)}
                activeOpacity={room.status === 'completed' ? 1 : (room.status === 'playing' && room.isJoined ? 0.7 : 1)}
              >
                <View style={styles.roomHeader}>
                  <View style={styles.roomInfo}>
                    <View style={styles.roomIdContainer}>
                      <Text style={styles.roomId}>
                        Room: {room.isJoined ? room.roomId : maskRoomCode(room.roomId)}
                      </Text>
                      {room.isJoined && (
                        <TouchableOpacity
                          style={styles.copyRoomIdButton}
                          onPress={() => handleCopyRoomId(room.roomId)}
                        >
                          {copiedRoomId === room.roomId ? (
                            <Check size={14} color="#10B981" />
                          ) : (
                            <Copy size={14} color="#6B7280" />
                          )}
                        </TouchableOpacity>
                      )}
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(room.status)}15` }]}>
                      <Text style={[styles.statusText, { color: getStatusColor(room.status) }]}>
                        {getStatusText(room.status)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.roomAmountContainer}>
                    <Text style={styles.roomAmount}>₹{room.amount}</Text>
                    {room.isCreator && (
                      <View style={styles.creatorBadge}>
                        <Crown size={12} color="#F59E0B" />
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.roomDetails}>
                  <View style={styles.roomStat}>
                    <Users size={16} color="#6B7280" />
                    <Text style={styles.roomStatText}>{room.players.length}/{room.maxPlayers}</Text>
                  </View>
                  <View style={styles.roomStat}>
                    <Clock size={16} color="#6B7280" />
                    <Text style={styles.roomStatText}>{room.createdAtFormatted}</Text>
                  </View>
                  {room.status === 'completed' && room.winner && (
                    <View style={styles.roomStat}>
                      <Trophy size={16} color="#10B981" />
                      <Text style={[styles.roomStatText, { color: '#10B981' }]}>
                        Won by {room.winner.name}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.playersContainer}>
                  <Text style={styles.playersLabel}>Players:</Text>
                  <Text style={styles.playerNames}>
                    {room.players && room.players.length > 0
                      ? room.players.map(player => player.name).join(', ')
                      : 'No players yet'
                    }
                  </Text>
                </View>

                {/* Only show action buttons for non-completed games */}
                {room.status !== 'completed' && (
                  <View style={styles.roomActions}>
                    {/* Show share button only if room has space available and user is joined */}
                    {shouldShowShareButton(room) && (
                      <TouchableOpacity
                        style={styles.shareButton}
                        onPress={() => handleShareRoom(room.roomId)}
                      >
                        <Share2 size={16} color="#2563EB" />
                        <Text style={styles.shareButtonText}>Share</Text>
                      </TouchableOpacity>
                    )}

                    {shouldShowWinnerButton(room) && (
                      <TouchableOpacity
                        style={styles.winnerButton}
                        onPress={() => handleRoomPress(room)}
                      >
                        <Trophy size={16} color="#10B981" />
                        <Text style={styles.winnerButtonText}>Tap to Declare Winner</Text>
                      </TouchableOpacity>
                    )}

                    {/* Show join button based on room availability */}
                    {shouldShowJoinedBadge(room) ? (
                      <View style={styles.joinedButton}>
                        <Check size={16} color="#10B981" />
                        <Text style={styles.joinedButtonText}>Joined</Text>
                      </View>
                    ) : shouldShowJoinButton(room) ? (
                      <TouchableOpacity
                        style={[
                          styles.joinButton,
                          isJoiningRoom === room._id && styles.disabledButton
                        ]}
                        onPress={() => handleJoinRoom(room)}
                        disabled={isJoiningRoom === room._id}
                      >
                        {isJoiningRoom === room._id ? (
                          <ActivityIndicator size={16} color="#FFFFFF" />
                        ) : (
                          <LogIn size={16} color="#FFFFFF" />
                        )}
                        <Text style={styles.joinButtonText}>
                          {isJoiningRoom === room._id ? 'Joining...' : 'Join'}
                        </Text>
                      </TouchableOpacity>
                    ) : room.status !== 'waiting' && room.status !== 'completed' ? (
                      <View style={styles.fullButton}>
                        <Text style={styles.fullButtonText}>Game Started</Text>
                      </View>
                    ) : room.players && room.players.length >= room.maxPlayers ? (
                      <View style={styles.fullButton}>
                        <Text style={styles.fullButtonText}>Room Full</Text>
                      </View>
                    ) : null}
                  </View>
                )}
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Gamepad2 size={48} color="#D1D5DB" />
              <Text style={styles.emptyStateTitle}>No rooms available</Text>
              <Text style={styles.emptyStateText}>Create a room to start playing!</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Create Room Modal */}
      <Modal
        visible={showCreateRoom}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateRoom(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Room</Text>
              <TouchableOpacity onPress={() => setShowCreateRoom(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Select Game</Text>
            <View style={styles.gameSelector}>
              {availableGames.map((game) => (
                <TouchableOpacity
                  key={game.id}
                  style={[
                    styles.gameOption,
                    selectedGame === game.name && styles.selectedGameOption
                  ]}
                  onPress={() => setSelectedGame(game.name)}
                >
                  <game.icon
                    size={20}
                    color={selectedGame === game.name ? '#2563EB' : '#6B7280'}
                  />
                  <Text style={[
                    styles.gameOptionText,
                    selectedGame === game.name && styles.selectedGameOptionText
                  ]}>
                    {game.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Room Code</Text>
            <TextInput
              style={styles.roomCodeInput}
              placeholder="Enter any unique room code"
              value={roomCode}
              onChangeText={setRoomCode}
              maxLength={50}
              autoCapitalize="none"
              autoComplete="off"
            />
            <Text style={styles.roomCodeNote}>
              Enter any unique room code (max 50 characters)
            </Text>

            <Text style={styles.inputLabel}>Entry Amount (₹10 - ₹10,000)</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="Enter amount"
              value={roomAmount}
              onChangeText={(text) => {
                const numericValue = text.replace(/[^0-9]/g, '');
                setRoomAmount(numericValue);
              }}
              keyboardType="numeric"
              maxLength={5}
            />

            <Text style={styles.inputLabel}>Number of Players</Text>
            <View style={styles.playerSelector}>
              {['2'].map((count) => (
                <TouchableOpacity
                  key={count}
                  style={[
                    styles.playerOption,
                    maxPlayers === count && styles.selectedPlayerOption
                  ]}
                  onPress={() => setMaxPlayers(count)}
                >
                  <Text style={[
                    styles.playerOptionText,
                    maxPlayers === count && styles.selectedPlayerOptionText
                  ]}>
                    {count} Players
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                (!roomCode.trim() || !roomAmount || parseInt(roomAmount) < 10 || isCreatingRoom) && styles.disabledButton
              ]}
              onPress={handleCreateRoom}
              disabled={!roomCode.trim() || !roomAmount || parseInt(roomAmount) < 10 || isCreatingRoom}
            >
              {isCreatingRoom ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmButtonText}>Create Room</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Declare Winner Modal */}
      <Modal
        visible={showDeclareWinner}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDeclareWinner(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Declare Winner</Text>
              <TouchableOpacity onPress={() => setShowDeclareWinner(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text style={styles.roomIdText}>
              Room: {selectedRoom?.roomId}
            </Text>

            <Text style={styles.prizePoolText}>
              Prize Pool: ₹{selectedRoom?.totalPrizePool?.toLocaleString() || (selectedRoom?.amount && selectedRoom?.players ? (selectedRoom.amount * selectedRoom.players.length).toLocaleString() : '0')}
            </Text>

            <Text style={styles.inputLabel}>Select Winner</Text>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setShowPlayerDropdown(!showPlayerDropdown)}
            >
              <Text style={[
                styles.dropdownText,
                !selectedWinner && styles.dropdownPlaceholder
              ]}>
                {selectedWinner ? selectedWinner.name : 'Choose winner from players'}
              </Text>
              <ChevronDown size={20} color="#6B7280" />
            </TouchableOpacity>

            {showPlayerDropdown && (
              <View style={styles.dropdown}>
                {selectedRoom?.players && selectedRoom.players.length > 0 ? selectedRoom.players.map((player) => (
                  <TouchableOpacity
                    key={player.userId._id}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedWinner(player);
                      setShowPlayerDropdown(false);
                    }}
                  >
                    <View style={styles.playerInfo}>
                      <Text style={styles.dropdownItemText}>{player.name}</Text>
                      {player.userId._id === user?._id && (
                        <Text style={styles.youLabel}>(You)</Text>
                      )}
                    </View>
                    {selectedWinner?.userId._id === player.userId._id && (
                      <Check size={16} color="#2563EB" />
                    )}
                  </TouchableOpacity>
                )) : (
                  <View style={styles.dropdownItem}>
                    <Text style={styles.dropdownItemText}>No players found</Text>
                  </View>
                )}
              </View>
            )}

            <Text style={styles.winnerNote}>
              Any player in the room can declare the winner. The winner will receive ₹{selectedRoom?.winnerAmount?.toLocaleString() || Math.floor((selectedRoom?.amount || 0) * (selectedRoom?.players?.length || 0) * 0.9).toLocaleString()} (after platform fee).
            </Text>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                (!selectedWinner || isDeclaringWinner) && styles.disabledButton
              ]}
              onPress={handleDeclareWinner}
              disabled={!selectedWinner || isDeclaringWinner}
            >
              {isDeclaringWinner ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmButtonText}>Declare Winner</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    paddingTop: 44,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  createButton: {
    backgroundColor: '#2563EB',
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: 16,
  },
  roomCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  playingRoomCard: {
    borderWidth: 2,
    borderColor: '#2563EB',
    backgroundColor: '#FEFEFE',
  },
  roomHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  roomInfo: {
    flex: 1,
  },
  roomIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 1,
  },
  roomId: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginRight: 6,
  },
  copyRoomIdButton: {
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  roomAmountContainer: {
    alignItems: 'flex-end',
  },
  roomAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2563EB',
  },
  creatorBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 2,
    marginTop: 2,
  },
  roomDetails: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  roomStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  roomStatText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },
  playersContainer: {
    marginBottom: 10,
  },
  playersLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  playerNames: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },
  roomActions: {
    flexDirection: 'row',
    gap: 6,
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    gap: 3,
  },
  shareButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563EB',
  },
  joinButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    backgroundColor: '#2563EB',
    borderRadius: 6,
    gap: 3,
  },
  joinButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  winnerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    gap: 3,
  },
  winnerButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#D97706',
  },
  joinedButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    backgroundColor: '#DCFCE7',
    borderRadius: 6,
    gap: 3,
  },
  joinedButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginTop: 12,
    marginBottom: 4,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  amountInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  gameSelector: {
    marginBottom: 24,
    gap: 8,
  },
  gameOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 12,
  },
  selectedGameOption: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },
  gameOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  selectedGameOptionText: {
    color: '#2563EB',
  },
  roomCodeInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    textAlign: 'center',
    letterSpacing: 1,
  },
  roomCodeNote: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 16,
  },
  playerSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  playerOption: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedPlayerOption: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },
  playerOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  selectedPlayerOptionText: {
    color: '#2563EB',
  },
  roomIdText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
    textAlign: 'center',
  },
  prizePoolText: {
    fontSize: 18,
    color: '#10B981',
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  dropdownText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  dropdownPlaceholder: {
    color: '#9CA3AF',
  },
  dropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  youLabel: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '600',
  },
  winnerNote: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 16,
  },
  confirmButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  disabledButton: {
    backgroundColor: '#D1D5DB',
  },
  fullButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    gap: 3,
  },
  fullButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
});