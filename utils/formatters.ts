// Utility functions for formatting data

export class Formatters {
  // Format currency amount
  static currency(amount: number): string {
    return `₹${amount.toLocaleString('en-IN')}`;
  }

  // Format time ago
  static timeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  }

  // Format date for display
  static date(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  // Format date and time
  static dateTime(dateString: string): string {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Format phone number for display
  static phone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `+91 ${cleaned}`;
    }
    return phone;
  }

  // Format room ID for display (mask if not joined)
  static roomId(roomId: string, isJoined: boolean = false): string {
    if (isJoined || roomId.length <= 2) {
      return roomId;
    }
    const prefix = roomId.substring(0, 2);
    const masked = '*'.repeat(roomId.length - 2);
    return prefix + masked;
  }

  // Format transaction type for display
  static transactionType(type: string): string {
    const typeMap: Record<string, string> = {
      'deposit': 'Money Added',
      'withdrawal': 'Money Withdrawn',
      'game_win': 'Game Won',
      'game_loss': 'Game Entry',
      'refund': 'Refund'
    };
    return typeMap[type] || type;
  }

  // Format game status for display
  static gameStatus(status: string): string {
    const statusMap: Record<string, string> = {
      'waiting': 'Waiting for Players',
      'playing': 'Game in Progress',
      'completed': 'Game Completed',
      'cancelled': 'Game Cancelled'
    };
    return statusMap[status] || status;
  }

  // Get status color
  static getStatusColor(status: string): string {
    const colorMap: Record<string, string> = {
      'waiting': '#F59E0B',
      'playing': '#2563EB',
      'completed': '#10B981',
      'cancelled': '#EF4444',
      'pending': '#F59E0B',
      'failed': '#EF4444'
    };
    return colorMap[status] || '#6B7280';
  }

  // Get transaction amount color
  static getTransactionAmountColor(type: string): string {
    const positiveTypes = ['deposit', 'game_win', 'refund'];
    return positiveTypes.includes(type) ? '#10B981' : '#EF4444';
  }

  // Get transaction amount prefix
  static getTransactionAmountPrefix(type: string): string {
    const positiveTypes = ['deposit', 'game_win', 'refund'];
    return positiveTypes.includes(type) ? '+' : '-';
  }

  // Truncate text with ellipsis
  static truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }

  // Format percentage
  static percentage(value: number): string {
    return `${Math.round(value)}%`;
  }

  // Format large numbers with K, M suffixes
  static compactNumber(num: number): string {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  }
}