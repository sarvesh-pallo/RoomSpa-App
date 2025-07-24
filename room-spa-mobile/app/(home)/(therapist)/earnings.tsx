import React, { useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface OrderData {
  id: string;
  orderNumber: string;
  amount: number;
  date: string;
}

const recentOrders: OrderData[] = [
  {
    id: '1',
    orderNumber: '#123',
    amount: 31.23,
    date: '17/06/2023'
  },
  {
    id: '2',
    orderNumber: '#567',
    amount: 61.23,
    date: '17/06/2023'
  },
  {
    id: '3',
    orderNumber: '#789',
    amount: 42.50,
    date: '16/06/2023'
  },
  {
    id: '4',
    orderNumber: '#456',
    amount: 55.75,
    date: '15/06/2023'
  }
];

const weeklyData = [
  { day: 'Mo', value: 1200 },
  { day: 'Tu', value: 2000 },
  { day: 'We', value: 800 },
  { day: 'Th', value: 1500 },
  { day: 'Fr', value: 2000 },
  { day: 'Sa', value: 700 },
  { day: 'Su', value: 1400 }
];

export default function EarningsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'day' | 'week' | 'month'>('week');
  
  // Find the maximum value for scaling the chart
  const maxValue = Math.max(...weeklyData.map(item => item.value));
  
  // Group orders by date
  const ordersByDate = recentOrders.reduce((acc, order) => {
    if (!acc[order.date]) {
      acc[order.date] = [];
    }
    acc[order.date].push(order);
    return acc;
  }, {} as Record<string, OrderData[]>);

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Purple Header */}
      <View className="bg-[#9E39BF] pt-10 pb-10 px-4">
        <View className="flex-row justify-between items-center">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="menu" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-medium">Earnings</Text>
          <TouchableOpacity>
            <Ionicons name="notifications" size={24} color="white" />
          </TouchableOpacity>
        </View>
        
        {/* Date Range */}
        <Text className="text-white text-center mt-2 opacity-80">Jun 19 - Jun 25</Text>
        
        {/* Total Earnings */}
        <Text className="text-white text-center text-3xl font-bold mt-2">THB 2,144.06</Text>
        
        {/* Stats Cards */}
        <View className="flex-row mt-4 -mb-6">
          <View className="flex-1 bg-white rounded-lg p-4 mr-2 shadow-sm">
            <Text className="text-[#9E39BF] text-center font-medium">Orders</Text>
            <Text className="text-[#9E39BF] text-center text-2xl font-bold">123</Text>
          </View>
          <View className="flex-1 bg-white rounded-lg p-4 ml-2 shadow-sm">
            <Text className="text-[#9E39BF] text-center font-medium">Online</Text>
            <Text className="text-[#9E39BF] text-center text-2xl font-bold">23h 39m</Text>
          </View>
        </View>
      </View>
      
      <ScrollView className="flex-1 pt-8 px-4">
        {/* Chart Section */}
        <View className="bg-white rounded-lg p-4 shadow-sm mb-6">
          {/* Tabs */}
          <View className="flex-row bg-gray-100 rounded-lg p-1 mb-4">
            <TouchableOpacity 
              className={`flex-1 py-2 ${activeTab === 'day' ? 'bg-white rounded-md shadow-sm' : ''}`}
              onPress={() => setActiveTab('day')}
            >
              <Text className={`text-center ${activeTab === 'day' ? 'text-[#9E39BF] font-medium' : 'text-gray-500'}`}>Day</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className={`flex-1 py-2 ${activeTab === 'week' ? 'bg-white rounded-md shadow-sm' : ''}`}
              onPress={() => setActiveTab('week')}
            >
              <Text className={`text-center ${activeTab === 'week' ? 'text-[#9E39BF] font-medium' : 'text-gray-500'}`}>Week</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className={`flex-1 py-2 ${activeTab === 'month' ? 'bg-white rounded-md shadow-sm' : ''}`}
              onPress={() => setActiveTab('month')}
            >
              <Text className={`text-center ${activeTab === 'month' ? 'text-[#9E39BF] font-medium' : 'text-gray-500'}`}>Month</Text>
            </TouchableOpacity>
          </View>
          
          {/* Y-axis labels */}
          <View className="absolute left-4 top-20 bottom-10 justify-between">
            <Text className="text-xs text-gray-500">2000</Text>
            <Text className="text-xs text-gray-500">1000</Text>
            <Text className="text-xs text-gray-500">500</Text>
          </View>
          
          {/* Bar Chart */}
          <View className="flex-row justify-between items-end h-48 ml-10 mt-2">
            {weeklyData.map((item, index) => (
              <View key={index} className="items-center">
                <View 
                  style={{
                    height: (item.value / maxValue) * 140,
                    width: 16,
                    backgroundColor: '#9E39BF',
                    borderRadius: 8,
                    marginBottom: 8
                  }}
                />
                <Text className="text-xs text-gray-500">{item.day}</Text>
              </View>
            ))}
          </View>
        </View>
        
        {/* Recent Orders */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-medium">Recent orders</Text>
            <TouchableOpacity>
              <Text className="text-[#9E39BF]">See all</Text>
            </TouchableOpacity>
          </View>
          
          {/* Orders List */}
          {Object.entries(ordersByDate).map(([date, orders]) => (
            <View key={date} className="mb-4">
              <View className="bg-blue-50 p-3 rounded-lg mb-2">
                <Text className="text-sm text-gray-600">Saturday</Text>
                <Text className="text-base font-medium">{date}</Text>
              </View>
              
              {orders.map(order => (
                <View key={order.id} className="flex-row items-center justify-between py-3 border-b border-gray-100">
                  <View className="flex-row items-center">
                    <View className="w-8 h-8 bg-[#9E39BF] opacity-20 rounded-md items-center justify-center mr-3">
                      <Ionicons name="document-text" size={16} color="#9E39BF" />
                    </View>
                    <Text>Order {order.orderNumber}</Text>
                  </View>
                  <Text className="font-medium">+ THB {order.amount.toFixed(2)}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}