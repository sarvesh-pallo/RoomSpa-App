import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, Modal, TextInput, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../../components/BottomTabBar';

interface Transaction {
    id: string;
    name: string;
    time: string;
    amount: number;
    type: 'credit' | 'debit';
}

export default function WalletScreen() {
    const router = useRouter();    const [balance, setBalance] = useState(500);
    const [totalExpend, setTotalExpend] = useState(500);
    const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [amountToAdd, setAmountToAdd] = useState<number>(0);
    const amountOptions = [100, 200, 500, 1000];

    const [transactions, setTransactions] = useState<Transaction[]>([
        {
            id: '1',
            name: 'Welton',
            time: 'Today at 09:20 am',
            amount: 570,
            type: 'debit'
        },
        {
            id: '2',
            name: 'Nathsam',
            time: 'Today at 09:20 am',
            amount: 570,
            type: 'credit'
        },
        {
            id: '3',
            name: 'Welton',
            time: 'Today at 09:20 am',
            amount: 570,
            type: 'debit'
        },
        {
            id: '4',
            name: 'Nathsam',
            time: 'Today at 09:20 am',
            amount: 570,
            type: 'credit'
        },
        {
            id: '5',
            name: 'Nathsam',
            time: 'Today at 09:20 am',
            amount: 570,
            type: 'debit'
        }
    ]);
    const renderTransactionItem = ({ item }: { item: Transaction }) => (
        <View className="flex-row items-center justify-between my-2 p-4 border border-purple-100 rounded-xl bg-white">
            <View className="flex-row items-center">
                <View className={`w-10 h-10 rounded-full items-center justify-center ${item.type === 'credit' ? 'bg-green-100' : 'bg-red-100'}`}>
                    <Ionicons name={item.type === 'credit' ? 'checkmark' : 'arrow-up'} size={20} color={item.type === 'credit' ? '#22C55E' : '#EF4444'} />
                </View>
                <View className="ml-3">
                    <Text className="font-medium text-gray-800">{item.name}</Text>
                    <Text className="text-xs text-gray-500">{item.time}</Text>
                </View>
            </View>

            <Text className={`font-medium text-lg ${item.type === 'credit' ? '' : 'text-red-500'} text-right`}>
                {item.type === 'debit' ? '-' : ''}THB {item.amount.toFixed(2)}
            </Text>
        </View>
    );
    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />
            <View className="pt-12 px-4 pb-4 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => router.push('/(home)/home')}>
                    <Ionicons name="menu" size={24} color="#333" />
                </TouchableOpacity>

                <Text className="text-xl font-medium">Wallet</Text>

                <View className="flex-row">
                    <TouchableOpacity className="w-10 h-10 bg-purple-50 rounded-lg items-center justify-center mr-2">
                        <Ionicons name="search" size={22} color="#333" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        className="w-10 h-10 bg-purple-50 rounded-lg items-center justify-center"
                        onPress={() => router.push('/(home)/notification')}
                    >
                        <Ionicons name="notifications-outline" size={22} color="#333" />
                    </TouchableOpacity>
                </View>
            </View>

            <View className="px-4">
                <View className="flex-row justify-end mb-2">
                    <TouchableOpacity
                        className="bg-white border border-primary rounded-md py-3 px-6"
                        onPress={() => setShowAddMoneyModal(true)}
                    >
                        <Text className="text-primary font-medium">Add Money</Text>
                    </TouchableOpacity>
                </View>
                <View className="flex-row justify-between mb-6 mt-6">
                    <View className="w-[48%] bg-purple-50 border border-purple-200 rounded-md p-5 py-10">
                        <Text className="text-3xl font-bold mb-1">THB {balance}</Text>
                        <Text className="text-sm text-gray-500 text-center">Available Balance</Text>
                    </View>

                    <View className="w-[48%] bg-purple-50 border border-purple-200 rounded-md p-5 py-10">
                        <Text className="text-3xl font-bold mb-1">THB {totalExpend}</Text>
                        <Text className="text-sm text-gray-500 text-center">Total Expend</Text>
                    </View>
                </View>
                <View className="flex-row justify-between items-center mb-3 mt-3">
                    <Text className="text-lg font-medium">Transactions</Text>
                    <TouchableOpacity onPress={() => {
                        alert('This would show a full transaction history page');
                    }}>
                        <Text className="text-primary text-sm">See All</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <FlatList
                data={transactions}
                renderItem={renderTransactionItem}
                keyExtractor={item => item.id}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
            />      
            <Modal
                animationType="slide"
                transparent={false}
                visible={showAddMoneyModal}
                onRequestClose={() => setShowAddMoneyModal(false)}
            >
                <View className="flex-1 bg-white">
                    <View className="pt-12 px-4 pb-4 flex-1 justify-between">
                        <View className="flex-row items-center">
                            <TouchableOpacity onPress={() => setShowAddMoneyModal(false)} className="pr-4">
                                <Ionicons name="chevron-back" size={28} color="#333" />
                            </TouchableOpacity>
                            <Text className="text-xl font-medium">Amount</Text>
                        </View>


                        <View className="mt-6 mb-6">
                            <View className="border border-gray-200 rounded-lg px-4 py-1 mb-1">
                                <TextInput
                                    className="text-gray-400 text-lg"
                                    placeholder="Enter Amount"
                                    keyboardType="numeric"
                                    value={amountToAdd > 0 ? amountToAdd.toString() : ''}
                                    onChangeText={(text) => setAmountToAdd(Number(text) || 0)}
                                />
                            </View>
                            <View className="flex-row justify-end mt-1">
                                <TouchableOpacity>
                                    <Text className="text-blue-500 text-sm">Add payment Method</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <Text className="text-gray-600 mb-3">Select Payment Method</Text>


                        <TouchableOpacity className="border border-gray-200 rounded-lg mb-3 p-3 flex-row items-center">
                            <View className="w-10 h-8 bg-black rounded justify-center items-center mr-3">
                                <Text className="text-white text-xs font-bold">VISA</Text>
                            </View>
                            <View>
                                <Text className="text-gray-400 font-medium">**** **** **** 8970</Text>
                                <Text className="text-gray-300 text-xs">Expires: 12/26</Text>
                            </View>
                        </TouchableOpacity>


                        <TouchableOpacity className="border border-gray-200 rounded-lg mb-3 p-3 flex-row items-center">
                            <Image
                                source={require('../../assets/images/payment/mastercard.png')}
                                style={{ width: 40, height: 28 }}
                                resizeMode="contain"
                                className="mr-3"
                            />
                            <View>
                                <Text className="text-gray-400 font-medium">**** **** **** 8970</Text>
                                <Text className="text-gray-300 text-xs">Expires: 12/26</Text>
                            </View>
                        </TouchableOpacity>


                        <TouchableOpacity className="border border-gray-200 rounded-lg mb-3 p-3 flex-row items-center">
                            <View className="w-10 h-8 bg-gray-100 rounded justify-center items-center mr-3">
                                <Text className="text-blue-500 text-xs font-bold">P</Text>
                            </View>
                            <View>
                                <Text className="text-gray-400 font-medium">mailaddress@mail.com</Text>
                                <Text className="text-gray-300 text-xs">Expires: 12/26</Text>
                            </View>
                        </TouchableOpacity>


                        <TouchableOpacity className="border border-gray-200 rounded-lg mb-3 p-3 flex-row items-center">
                            <View className="w-10 h-8 bg-gray-100 rounded justify-center items-center mr-3">
                                <Text className="text-green-600 text-sm font-bold">$</Text>
                            </View>
                            <View>
                                <Text className="text-gray-400 font-medium">Cash</Text>
                                <Text className="text-gray-300 text-xs">Expires: 12/26</Text>
                            </View>
                        </TouchableOpacity>

                        <View className="mt-auto">
                            <TouchableOpacity
                                className="bg-primary py-4 rounded-lg items-center mb-8"
                                disabled={amountToAdd <= 0}                                
                                onPress={() => {
                                    if (amountToAdd > 0) {
                                        setBalance(balance + amountToAdd);
                                        const newTransaction = {
                                            id: (transactions.length + 1).toString(),
                                            name: 'Add Money',
                                            time: 'Today at ' + new Date().getHours() + ':' +
                                                (new Date().getMinutes() < 10 ? '0' : '') + new Date().getMinutes() +
                                                (new Date().getHours() >= 12 ? ' pm' : ' am'),
                                            amount: amountToAdd,
                                            type: 'credit' as const
                                        };
                                        setTransactions([newTransaction, ...transactions]);
                                        setShowAddMoneyModal(false);

                                        setShowSuccessModal(true);
                                    }
                                }}
                            >
                                <Text className="text-white font-medium">Confirm</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>            
                </Modal>


            <Modal
                animationType="fade"
                transparent={true}
                visible={showSuccessModal}
                onRequestClose={() => setShowSuccessModal(false)}
            >
                <View className="flex-1 bg-black/50 justify-center items-center">
                    <View className="bg-white rounded-xl p-5 w-[80%] items-center">
                        <TouchableOpacity 
                            className="absolute top-2 right-2"
                            onPress={() => setShowSuccessModal(false)}
                        >
                            <Ionicons name="close" size={24} color="#333" />
                        </TouchableOpacity>
                        
                        <Image 
                            source={require('../../assets/images/payment/tick.png')} 
                            style={{ width: 90, height: 90, marginVertical: 20 }}
                            resizeMode="contain"
                        />
                        
                        <Text className="text-xl font-bold mb-1">Add Success</Text>
                        <Text className="text-gray-500 text-sm mb-4 text-center">Your money has been add successfully</Text>
                        
                        <Text className="text-gray-500 text-sm mb-1">Amount</Text>
                        <Text className="text-2xl font-bold mb-6">THB {amountToAdd}</Text>
                        
                        <TouchableOpacity
                            className="bg-primary w-full py-3 rounded-lg items-center"
                            onPress={() => {
                                setShowSuccessModal(false);
                                setAmountToAdd(0);
                                router.push('/(home)/home');
                            }}
                        >
                            <Text className="text-white font-medium">Back Home</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <View className="absolute bottom-0 left-0 right-0">
                <BottomTabBar currentRoute="/wallet" />
            </View>
        </View>
    );
}
