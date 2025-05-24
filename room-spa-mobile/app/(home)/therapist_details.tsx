import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  ScrollView, 
  Dimensions, 
  FlatList,
  StyleSheet
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

interface Review {
  id: string;
  userName: string;
  date: string;
  rating: number;
  comment: string;
}

export default function TherapistDetails() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { id } = params;
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  
  const therapist = {
    id: id as string,
    name: 'Shofie Sen',
    rating: 4.9,
    reviews: 31,
    location: 'West Minister Business Road, Thailand',
    distance: '800m',
    description: 'Sea Spa Center is a luxurious wellness retreat offering authentic Thai spa experiences with a nature-inspired ambiance. Located in the heart of Bangkok, we specialize in traditional Thai massages, aromatherapy, deep tissue treatments, and rejuvenating facials. Our certified spa experts ensure a relaxing and refreshing experience, whether at our spa or in the comfort of your home. Book an appointment today and let the waves of relaxation soothe your body and mind! 💆‍♀️🧖',
    images: [
      require('../../assets/images/therapist/profile-img.png'),
      require('../../assets/images/therapist/profile-img.png'),
      require('../../assets/images/therapist/profile-img.png'),
    ]
  };
  
  const reviews: Review[] = [
    {
      id: '1',
      userName: 'Aditya Agarwal',
      date: '28 Jan 2025',
      rating: 5,
      comment: 'I had the most relaxing Thai massage at Sea Spa Center! The atmosphere was incredibly calming, and the therapist was highly skilled. The home service option was a game-changer - the expert arrived on time, verified the OTP, and provided a top-notch experience right in my living room. Highly recommend to anyone looking for a premium spa service in Bangkok!'
    },
    {
      id: '2',
      userName: 'Priya Sharma',
      date: '15 Jan 2025',
      rating: 4,
      comment: 'Great experience overall. The therapist was professional and knowledgeable.'
    },
    {
      id: '3',
      userName: 'Raj Patel',
      date: '2 Jan 2025',
      rating: 5,
      comment: 'Excellent service and very relaxing environment. Will definitely come back!'
    }
  ];
  
  const handleBack = () => {
    router.back();
  };
  
  const handleBookTherapist = () => {
    router.push(`/book_appointment?id=${therapist.id}`);
  };
  
  const renderImageItem = ({ item, index }: { item: any, index: number }) => {
    return (
      <View style={{ width, height: 250 }}>
        <Image 
          source={item} 
          style={styles.carouselImage}
          resizeMode="cover"
        />
      </View>
    );
  };
  
  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;
  
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50
  }).current;
  
  const renderStar = (index: number, rating: number) => {
    const filled = index < Math.floor(rating);
    const halfFilled = !filled && index < Math.ceil(rating) && rating % 1 !== 0;
    
    if (filled) {
      return <Ionicons key={index} name="star" size={16} color="#FFD700" />;
    } else if (halfFilled) {
      return <Ionicons key={index} name="star-half" size={16} color="#FFD700" />;
    } else {
      return <Ionicons key={index} name="star-outline" size={16} color="#FFD700" />;
    }
  };
  
  return (
    <View className="flex-1 bg-white">
      <StatusBar style="light" />
      
      <View style={styles.carouselContainer}>
        <FlatList
          ref={flatListRef}
          data={therapist.images}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderImageItem}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
        
        <View style={styles.paginationContainer}>
          {therapist.images.map((_, index) => (
            <View 
              key={index} 
              style={[
                styles.paginationDot, 
                index === activeIndex && styles.activePaginationDot
              ]} 
            />
          ))}
        </View>
        
        <TouchableOpacity
          className="absolute top-[50px] left-5 flex-row items-center bg-black/30 rounded-[20px] p-[5px] pr-[10px]"
          onPress={handleBack}
        >
          <Ionicons name="chevron-back" size={24} color="#ffffff" />
          <Text className="text-white ml-[5px]">Back</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView className="flex-1 px-5 py-5">
        <View className="mb-5">
          <Text className="text-2xl font-bold text-black mb-[5px]">{therapist.name}</Text>
          
          <View className="flex-row items-center mb-[5px]">
            {[...Array(5)].map((_, i) => renderStar(i, therapist.rating))}
            <Text className="text-[#888] text-sm"> {therapist.rating} ({therapist.reviews} reviews)</Text>
          </View>
          
          <View className="mt-[10px]">
            <Text className="text-sm text-[#555] mb-[5px]">{therapist.location}</Text>
            <View className="flex-row items-center">
              <Ionicons name="location" size={16} color="#9E39BF" />
              <Text className="text-sm text-primary ml-[5px]">{therapist.distance}</Text>
            </View>
          </View>
          
          <View className="h-[1px] bg-[#eee] my-[15px]" />
          
          <Text className="text-sm leading-[22px] text-[#555]">{therapist.description}</Text>
        </View>
        
        <View className="mb-[80px]">
          <Text className="text-lg font-bold mb-[15px]">Review</Text>
          
          {reviews.map((review) => (
            <View key={review.id} className="mb-5 pb-[15px] border-b border-[#eee]">
              <Text className="text-base font-bold mb-[2px]">{review.userName}</Text>
              <Text className="text-xs text-[#888] mb-2">{review.date}</Text>
              <Text className="text-sm leading-5 mb-[10px]">{review.comment}</Text>
              <View className="flex-row">
                {[...Array(5)].map((_, i) => (
                  <Ionicons
                    key={i}
                    name={i < review.rating ? "star" : "star-outline"}
                    size={16}
                    color="#FFD700"
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      
      <View className="absolute bottom-0 left-0 right-0 p-[15px] bg-white border-t border-[#eee]">
        <TouchableOpacity 
          className="bg-primary p-[15px] rounded-[10px] items-center"
          onPress={handleBookTherapist}
        >
          <Text className="text-white font-bold text-base">Book Therapist</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carouselContainer: {
    height: 250,
    position: 'relative',
  },
  carouselImage: {
    width: '100%',
    height: '100%',
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 15,
    flexDirection: 'row',
    alignSelf: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  activePaginationDot: {
    backgroundColor: '#ffffff',
  },
});
