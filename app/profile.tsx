import React, { useState, useEffect } from 'react';
import { 
  View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator, 
  Image, Modal, TextInput, KeyboardAvoidingView, Platform, Linking 
} from 'react-native';
import { styled } from 'nativewind';
import { useRouter, Stack } from 'expo-router';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import i18n from '../i18n'; 
import { decode } from 'base64-arraybuffer';

const StyledView = styled(View);
const StyledText = styled(Text);

export default function ProfileScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [bio, setBio] = useState('');           
  const [location, setLocation] = useState(''); 
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', bio: '', location: '' });

  const [stats, setStats] = useState({ posts: 0, likes: 0, following: 0 });

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        setIsLoggedIn(true);
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        setUserName(profile?.full_name || user.user_metadata?.display_name || user.email?.split('@')[0] || i18n.t('guest'));
        setAvatar(profile?.avatar_url || user.user_metadata?.avatar_url || null);
        setBio(profile?.bio || '');
        setLocation(profile?.location || '');

        const { count: postsCount } = await supabase
          .from('posts')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        setStats({ posts: postsCount || 0, likes: 0, following: 0 });
      } else {
        setIsLoggedIn(false);
      }
    } catch (e) {
      console.log('Check user error:', e);
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = async (uri: string, base64Str: string) => {
    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, decode(base64Str), { contentType: `image/${fileExt}`, upsert: true });

      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);

      await supabase.from('user_profiles').upsert({ 
        id: user.id, 
        avatar_url: publicUrl,
        updated_at: new Date()
      });

      setAvatar(publicUrl);
      Alert.alert(i18n.t('alertTitle') || "Success", "Avatar updated!");
    } catch (error: any) {
      Alert.alert(i18n.t('hint'), error.message);
    } finally {
      setUploading(false);
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], 
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true, 
    });
    if (!result.canceled && result.assets[0].base64) {
      uploadAvatar(result.assets[0].uri, result.assets[0].base64);
    }
  };

  const handleSaveProfile = async () => {
    if (!editForm.name.trim()) return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('user_profiles').upsert({ 
        id: user.id, 
        full_name: editForm.name,
        bio: editForm.bio,
        location: editForm.location,
        updated_at: new Date()
      });

      setUserName(editForm.name);
      setBio(editForm.bio);
      setLocation(editForm.location);
      setIsEditingProfile(false);
      Alert.alert(i18n.t('alertTitle') || "Success", "Profile updated!");
    } catch (error: any) {
      Alert.alert(i18n.t('hint'), error.message);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    await AsyncStorage.clear();
    setIsLoggedIn(false);
    router.replace('/'); 
  };

  // 💡 跳轉到忘記密碼/客服引導頁面
  const handleSupport = () => {
    // 這裡直接跳轉到你內部的 forgot-password 頁面
    router.push('/forgot-password'); 
  };

  const handleComingSoon = () => {
    Alert.alert(i18n.t('hint'), i18n.t('comingSoon'));
  };

  if (loading) {
    return <StyledView className="flex-1 justify-center items-center bg-gray-50"><ActivityIndicator color="#EF4444" size="large" /></StyledView>;
  }

  return (
    <StyledView className="flex-1 bg-gray-50">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView showsVerticalScrollIndicator={false}>
        
        <StyledView className="bg-red-500 h-64 absolute w-full rounded-b-[40px]" />
        
        <StyledView className="px-5 pt-20">
          
          <StyledView className="bg-white rounded-[32px] p-6 shadow-xl mb-6">
            {isLoggedIn ? (
              <>
                <StyledView className="flex-row items-center mb-5">
                  <TouchableOpacity onPress={pickImage} disabled={uploading} className="relative mr-5">
                    <StyledView className="w-20 h-20 rounded-full bg-gray-100 overflow-hidden items-center justify-center border-2 border-red-100">
                      {uploading ? <ActivityIndicator color="#EF4444" /> : avatar ? <Image source={{ uri: avatar }} className="w-full h-full" /> : <StyledText className="text-4xl">🌍</StyledText>}
                    </StyledView>
                    <StyledView className="absolute bottom-0 right-0 bg-gray-900 w-7 h-7 rounded-full items-center justify-center border-2 border-white">
                      <StyledText className="text-white text-[10px]">📷</StyledText>
                    </StyledView>
                  </TouchableOpacity>

                  <StyledView className="flex-1">
                    <StyledView className="flex-row items-center mb-1">
                      <StyledText className="text-2xl font-black text-gray-900 mr-2" numberOfLines={1}>{userName}</StyledText>
                      <StyledView className="bg-red-50 px-2 py-0.5 rounded-md">
                         <StyledText className="text-red-500 font-black text-[10px] tracking-widest">{i18n.t('vip')}</StyledText>
                      </StyledView>
                    </StyledView>
                    
                    {location ? <StyledText className="text-gray-400 text-xs mb-1 font-medium">📍 {location}</StyledText> : null}
                    {bio ? <StyledText className="text-gray-500 text-sm leading-5" numberOfLines={2}>{bio}</StyledText> : null}
                  </StyledView>
                </StyledView>

                <TouchableOpacity onPress={() => {
                  setEditForm({ name: userName, bio: bio, location: location });
                  setIsEditingProfile(true);
                }} className="bg-gray-50 py-3 rounded-2xl items-center border border-gray-100">
                  <StyledText className="text-gray-600 font-bold text-sm">{i18n.t('editProfile')}</StyledText>
                </TouchableOpacity>

                <StyledView className="flex-row justify-between mt-6 px-2 border-t border-gray-50 pt-5">
                  <TouchableOpacity onPress={() => {
                      if(isLoggedIn) router.push({ pathname: '/user_profile', params: { uid: supabase.auth.getUser() } });
                  }} className="items-center">
                    <StyledText className="text-xl font-black text-gray-900">{stats.posts}</StyledText>
                    <StyledText className="text-gray-400 text-xs font-bold mt-1">{i18n.t('footprints')}</StyledText>
                  </TouchableOpacity>
                  
                  <TouchableOpacity onPress={handleComingSoon} className="items-center">
                    <StyledText className="text-xl font-black text-gray-900">{stats.likes}</StyledText>
                    <StyledText className="text-gray-400 text-xs font-bold mt-1">{i18n.t('likes')}</StyledText>
                  </TouchableOpacity>
                  
                  <TouchableOpacity onPress={handleComingSoon} className="items-center">
                    <StyledText className="text-xl font-black text-gray-900">{stats.following}</StyledText>
                    <StyledText className="text-gray-400 text-xs font-bold mt-1">{i18n.t('following')}</StyledText>
                  </TouchableOpacity>
                </StyledView>
              </>
            ) : (
              <StyledView className="items-center py-6">
                <StyledView className="w-20 h-20 rounded-full bg-gray-50 items-center justify-center mb-4"><StyledText className="text-4xl">👤</StyledText></StyledView>
                <StyledText className="text-xl font-black text-gray-900 mb-6">{i18n.t('notLoggedIn')}</StyledText>
                <TouchableOpacity onPress={() => router.push('/login')} className="bg-red-500 w-full py-4 rounded-2xl shadow-sm"><StyledText className="text-white text-center font-black">{i18n.t('goLogin')}</StyledText></TouchableOpacity>
              </StyledView>
            )}
          </StyledView>

          {isLoggedIn && (
            <StyledView className="space-y-3 mb-10">
              
              <StyledText className="text-xs font-bold text-gray-400 ml-4 mb-1 tracking-widest uppercase">{i18n.t('creationCenter')}</StyledText>
              <StyledView className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-50">
                
                <TouchableOpacity onPress={() => router.push('/orders')} className="p-5 flex-row items-center justify-between border-b border-gray-50">
                  <StyledView className="flex-row items-center"><StyledText className="text-xl mr-4">📋</StyledText><StyledText className="font-bold text-gray-800 text-base">{i18n.t('myOrders')}</StyledText></StyledView>
                  <StyledText className="text-gray-300 font-bold">❯</StyledText>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/message')} className="p-5 flex-row items-center justify-between border-b border-gray-50">
                  <StyledView className="flex-row items-center"><StyledText className="text-xl mr-4">🔔</StyledText><StyledText className="font-bold text-gray-800 text-base">{i18n.t('notifications')}</StyledText></StyledView>
                  <StyledText className="text-gray-300 font-bold">❯</StyledText>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleComingSoon} className="p-5 flex-row items-center justify-between border-b border-gray-50">
                  <StyledView className="flex-row items-center"><StyledText className="text-xl mr-4">⭐</StyledText><StyledText className="font-bold text-gray-800 text-base">{i18n.t('myFavorites')}</StyledText></StyledView>
                  <StyledText className="text-gray-300 font-bold">❯</StyledText>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleComingSoon} className="p-5 flex-row items-center justify-between">
                  <StyledView className="flex-row items-center"><StyledText className="text-xl mr-4">📝</StyledText><StyledText className="font-bold text-gray-800 text-base">{i18n.t('drafts')}</StyledText></StyledView>
                  <StyledText className="text-gray-300 font-bold">❯</StyledText>
                </TouchableOpacity>
              </StyledView>

              <StyledText className="text-xs font-bold text-gray-400 ml-4 mt-4 mb-1 tracking-widest uppercase">{i18n.t('systemServices')}</StyledText>
              <StyledView className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-50">
                
                {/* 💡 修改：點擊跳轉到 Tawk.to 客服 */}
                <TouchableOpacity onPress={handleSupport} className="p-5 flex-row items-center justify-between border-b border-gray-50">
                  <StyledView className="flex-row items-center"><StyledText className="text-xl mr-4">🎧</StyledText><StyledText className="font-bold text-gray-800 text-base">{i18n.t('helpAndSupport')}</StyledText></StyledView>
                  <StyledText className="text-gray-300 font-bold">❯</StyledText>
                </TouchableOpacity>
                
                <TouchableOpacity onPress={() => router.push('/settings')} className="p-5 flex-row items-center justify-between">
                  <StyledView className="flex-row items-center"><StyledText className="text-xl mr-4">⚙️</StyledText><StyledText className="font-bold text-gray-800 text-base">{i18n.t('sysSettings')}</StyledText></StyledView>
                  <StyledText className="text-gray-300 font-bold">❯</StyledText>
                </TouchableOpacity>
              </StyledView>

              <TouchableOpacity onPress={handleSignOut} className="mt-6 items-center py-4">
                <StyledText className="text-gray-400 font-bold text-sm">{i18n.t('logout')}</StyledText>
              </TouchableOpacity>
            </StyledView>
          )}
        </StyledView>
      </ScrollView>

      {/* 編輯資料 Modal */}
      <Modal visible={isEditingProfile} transparent={true} animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end bg-black/40">
          <StyledView className="bg-white rounded-t-[32px] p-6 pb-10 shadow-2xl">
            <StyledView className="flex-row justify-between items-center mb-6">
              <TouchableOpacity onPress={() => setIsEditingProfile(false)} className="p-2"><StyledText className="text-gray-400 font-bold text-base">{i18n.t('cancel')}</StyledText></TouchableOpacity>
              <StyledText className="text-lg font-black text-gray-900">{i18n.t('editProfile')}</StyledText>
              <TouchableOpacity onPress={handleSaveProfile} className="p-2"><StyledText className="text-red-500 font-bold text-base">{i18n.t('save')}</StyledText></TouchableOpacity>
            </StyledView>

            <StyledView className="space-y-4">
              <StyledView>
                <StyledText className="text-xs font-bold text-gray-400 mb-2 ml-1">{i18n.t('nickname')}</StyledText>
                <TextInput value={editForm.name} onChangeText={(t) => setEditForm({...editForm, name: t})} className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-900 text-base border border-gray-100" />
              </StyledView>
              <StyledView>
                <StyledText className="text-xs font-bold text-gray-400 mb-2 ml-1">{i18n.t('location')}</StyledText>
                <TextInput value={editForm.location} onChangeText={(t) => setEditForm({...editForm, location: t})} placeholder={i18n.t('locationPlaceholder')} placeholderTextColor="#D1D5DB" className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-900 text-base border border-gray-100" />
              </StyledView>
              <StyledView>
                <StyledText className="text-xs font-bold text-gray-400 mb-2 ml-1">{i18n.t('bio')}</StyledText>
                <TextInput value={editForm.bio} onChangeText={(t) => setEditForm({...editForm, bio: t})} placeholder={i18n.t('bioPlaceholder')} placeholderTextColor="#D1D5DB" multiline className="bg-gray-50 p-4 rounded-2xl font-bold text-gray-900 text-base h-24 border border-gray-100" textAlignVertical="top" />
              </StyledView>
            </StyledView>
          </StyledView>
        </KeyboardAvoidingView>
      </Modal>
    </StyledView>
  );
}