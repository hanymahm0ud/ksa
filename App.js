import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  SafeAreaView,
  Platform,
  StatusBar as RNStatusBar,
  Modal,
  Pressable,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');
const STATUS_BAR = Platform.OS === 'ios' ? 44 : (RNStatusBar.currentHeight || 24);

const COLORS = {
  bg: '#0d0d0d',
  headerGreen: '#006838',
  green: '#006838',
  greenLight: '#A8D5C4',
  cardDark: '#1C1C1E',
  cardSurvey: '#004D29',
  textSec: '#A1A1A6',
  modalGray: '#3A3F42',
};

const DATABASE_URL =
  'https://raw.githubusercontent.com/hanyma77moud-ctrl/database/main/data.json';

// كارت المستخدم: صورة البطاقة + الصورة الشخصية
function IdCardImage({ style, user }) {
  return (
    <View style={[s.cardBox, style]}>
      <Image
        source={{ uri: user?.idImage }}
        style={s.cardBg}
        resizeMode="cover"
      />

      <Image
        source={{ uri: user?.personalImage }}
        style={s.cardPhoto}
        resizeMode="cover"
      />
    </View>
  );
}

// وثائقي الرقمية: صورة idImage فقط
function DocumentImage({ style, user }) {
  return (
    <View style={[s.cardBox, style]}>
      <Image
        source={{ uri: user?.idImage }}
        style={s.cardBg}
        resizeMode="cover"
        onError={(e) =>
          console.log('ID Image Error:', e.nativeEvent.error, 'URL:', user?.idImage)
        }
      />
    </View>
  );
}
export default function App() {
  const [screen, setScreen] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showFullId, setShowFullId] = useState(false);
  const [timer, setTimer] = useState(30);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const openErrorPage = () => {
    setScreen('error');
  };

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setLoginError('أدخل اسم المستخدم وكلمة المرور');
      return;
    }

    setLoading(true);
    setLoginError('');

    try {
      const response = await fetch(DATABASE_URL);

      if (!response.ok) {
        throw new Error('Database request failed');
      }

      const database = await response.json();

      const user = (database.users || []).find(
        (item) =>
          String(item.username).toLowerCase() ===
            username.trim().toLowerCase() &&
          item.password === password
      );

      if (!user) {
        setLoginError('اسم المستخدم أو كلمة المرور غير صحيحة');
        return;
      }

      setCurrentUser(user);
      setScreen('home');
    } catch (error) {
      setLoginError('تعذر تحميل البيانات. تحقق من الاتصال بالإنترنت.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let t;

    if (showFullId) {
      setTimer(30);

      t = setInterval(() => {
        setTimer((p) => (p <= 1 ? 30 : p - 1));
      }, 1000);
    }

    return () => clearInterval(t);
  }, [showFullId]);

  // Error Screen
  if (screen === 'error') {
    return (
      <SafeAreaView style={s.container}>
        <StatusBar style="light" />
        <RNStatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

        <View style={s.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={65}
            color={COLORS.greenLight}
          />

          <Text style={s.errorTitle}>
            حدث خطأ، حاول لاحقًا
          </Text>

          <TouchableOpacity
            style={s.errorBackBtn}
            onPress={() => setScreen('home')}
            activeOpacity={0.8}
          >
            <Text style={s.errorBackText}>رجوع</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Login Screen
  if (screen === 'login') {
    return (
      <SafeAreaView style={s.container}>
        <StatusBar style="light" />
        <RNStatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

        <View style={s.loginTop}>
          <TouchableOpacity onPress={openErrorPage}>
            <Ionicons
              name="arrow-forward"
              size={24}
              color={COLORS.greenLight}
            />
          </TouchableOpacity>
        </View>

        <View style={s.loginBody}>
          <Image
            source={require('./assets/absher-white-hq.png')}
            style={s.logo}
            resizeMode="contain"
          />

          <Text style={s.loginTitle}>تسجيل الدخول الى أبشر</Text>

          <View style={s.field}>
            //<Text style={s.fieldLabel}>اسم المستخدم</Text>

            <TextInput
              style={s.input}
              value={username}
              onChangeText={setUsername}
              placeholder="أدخل اسم المستخدم أو رقم الهوية"
              placeholderTextColor="#666"
              autoCapitalize="none"
              textAlign="right"
            />
          </View>

          <View style={s.field}>
            <Text style={s.fieldLabel}>كلمة المرور</Text>

            <TextInput
              style={s.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#666"
              secureTextEntry
              textAlign="right"
            />
          </View>

          <TouchableOpacity
            style={s.rememberRow}
            onPress={() => setRemember(!remember)}
          >
            <Text style={s.rememberTxt}>تذكرني</Text>

            <View style={[s.checkbox, remember && s.checkboxOn]}>
              {remember && (
                <Ionicons name="checkmark" size={14} color="#fff" />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.loginBtn}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={s.loginBtnTxt}>
              {loading ? 'جارٍ التحقق...' : 'تسجيل الدخول'}
            </Text>
          </TouchableOpacity>

          {!!loginError && (
            <Text style={s.loginError}>{loginError}</Text>
          )}

          <TouchableOpacity
            style={{ marginTop: 18 }}
            onPress={openErrorPage}
          >
            <Text style={s.forgot}>نسيت كلمة المرور</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Home Screen
  return (
    <View style={s.container}>
      <StatusBar style="light" backgroundColor={COLORS.headerGreen} />
      <RNStatusBar
        barStyle="light-content"
        backgroundColor={COLORS.headerGreen}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.headerContainer}>
          <View
            style={{
              height: STATUS_BAR,
              backgroundColor: COLORS.headerGreen,
            }}
          />

          <View style={s.header}>
            <View style={s.headerLeft}>
              <TouchableOpacity style={s.hBtn} onPress={openErrorPage}>
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color={COLORS.greenLight}
                />
              </TouchableOpacity>

              <TouchableOpacity style={s.hBtn} onPress={openErrorPage}>
                <Ionicons
                  name="settings-outline"
                  size={22}
                  color={COLORS.greenLight}
                />
              </TouchableOpacity>

              <TouchableOpacity style={s.hBtn} onPress={openErrorPage}>
                <Ionicons
                  name="search"
                  size={22}
                  color={COLORS.greenLight}
                />
              </TouchableOpacity>
            </View>

            <View style={s.headerRight}>
              <Image
                source={require('./assets/absher-white-hq.png')}
                style={s.headerLogos}
                resizeMode="contain"
              />
            </View>
          </View>
        </View>

        {/* User Profile - Overlapping Header */}
        <View style={s.profile}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={s.pName}>{currentUser?.nameAr}</Text>

            <Text style={s.pId}>
              رقم الهوية: {currentUser?.idNumber}
            </Text>
          </View>

          <Image
            source={{ uri: currentUser?.personalImage }}
            style={s.pPhoto}
            resizeMode="cover"
          />
        </View>

        {/* Survey */}
        <TouchableOpacity
          style={s.survey}
          activeOpacity={0.9}
          onPress={openErrorPage}
        >
          <View style={s.surveyIcon}>
            <Ionicons
              name="chatbubble-ellipses"
              size={20}
              color="#fff"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={s.surveyTitle}>
              استبيان سريع لتحسين تجربتك
            </Text>

            <Text style={s.surveyDesc}>
              قيم تجربتك مع أبشر لمساعدتنا على تحسين خدماتنا.
            </Text>

            <Text style={s.surveyLink}>ابدأ الاستبيان</Text>
          </View>
        </TouchableOpacity>

        <Text style={s.secTitle}>وثائقي الرقمية</Text>

        {/* ID Card - Only Working Service */}
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => setShowFullId(true)}
          style={s.idWrap}
        >
          <DocumentImage user={currentUser} />
        </TouchableOpacity>

        {/* Quick Services */}
        <View style={s.quick}>
          <Text style={s.quickTitle}>الوصول السريع</Text>

          <TouchableOpacity
            style={s.svcFull}
            activeOpacity={0.9}
            onPress={openErrorPage}
          >
            <View style={s.svcRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.svcTitle}>مركباتي</Text>

                <Text style={s.svcDesc}>
                  عرض التفاصيل، تجديد الوثائق، الإبلاغ عن الحوادث، والمزيد.
                </Text>
              </View>

              <Ionicons
                name="car-outline"
                size={28}
                color={COLORS.greenLight}
              />
            </View>
          </TouchableOpacity>

          <View style={s.grid}>
            <TouchableOpacity
              style={s.svcHalf}
              activeOpacity={0.9}
              onPress={openErrorPage}
            >
              <Ionicons
                name="map-outline"
                size={28}
                color={COLORS.greenLight}
              />
              <Text style={s.svcHalfTitle}>أبشر سفر</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={s.svcHalf}
              activeOpacity={0.9}
              onPress={openErrorPage}
            >
              <Ionicons
                name="finger-print"
                size={28}
                color={COLORS.greenLight}
              />
              <Text style={s.svcHalfTitle}>خدمات التوثيق</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={s.svcHalf}
              activeOpacity={0.9}
              onPress={openErrorPage}
            >
              <MaterialCommunityIcons
                name="card-account-details-outline"
                size={28}
                color={COLORS.greenLight}
              />
              <Text style={s.svcHalfTitle}>تحديث صورة المقيم</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={s.svcHalf}
              activeOpacity={0.9}
              onPress={openErrorPage}
            >
              <MaterialCommunityIcons
                name="car-info"
                size={28}
                color={COLORS.greenLight}
              />
              <Text style={s.svcHalfTitle}>تسجيل حادث بسيط</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={s.svcFull}
            activeOpacity={0.9}
            onPress={openErrorPage}
          >
            <View style={s.svcRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.svcTitle}>أسلحتي</Text>

                <Text style={s.svcDesc}>
                  عرض تفاصيل الأسلحة وإصدار وعرض تصاريح نقل السلاح
                </Text>
              </View>

              <MaterialCommunityIcons
                name="pistol"
                size={26}
                color={COLORS.greenLight}
              />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Chat Button */}
      <TouchableOpacity style={s.fab} onPress={openErrorPage}>
        <Ionicons
          name="chatbubble-ellipses"
          size={24}
          color="#0d3d30"
        />
      </TouchableOpacity>

{/* Bottom Tabs */}
      <View style={s.tabs}>
        <TouchableOpacity style={s.tab} onPress={openErrorPage}>
          <MaterialCommunityIcons name="view-grid" size={24} color="#A0A5A3" />
          <Text style={s.tabTxt}>خدمات أخرى</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.tab} onPress={openErrorPage}>
          <MaterialCommunityIcons name="account-group" size={24} color="#A0A5A3" />
          <Text style={s.tabTxt}>عمالتي</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.tab} onPress={openErrorPage}>
          <MaterialCommunityIcons name="human-male-female-child" size={24} color="#A0A5A3" />
          <Text style={s.tabTxt}>عائلتي</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.tab} onPress={openErrorPage}>
          <MaterialCommunityIcons name="account" size={24} color="#A0A5A3" />
          <Text style={s.tabTxt}>خدماتي</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={s.tab}
          onPress={() => setScreen('home')}
        >
          <MaterialCommunityIcons name="home" size={24} color={COLORS.greenLight} />
          <Text style={[s.tabTxt, { color: COLORS.greenLight, fontWeight: '700' }]}>
            الرئيسية
          </Text>
        </TouchableOpacity>
      </View>

      {/* ID Modal */}
      <Modal
        visible={showFullId}
        animationType="fade"
        onRequestClose={() => setShowFullId(false)}
      >
        <View style={s.modalBg}>
          <Pressable
            style={s.closeBtn}
            onPress={() => setShowFullId(false)}
          >
            <Ionicons name="close" size={26} color="#fff" />
          </Pressable>

          <ScrollView pagingEnabled showsVerticalScrollIndicator={false}>
            {/* ID Card */}
            <View style={s.page}>
              <View style={s.rotated}> 
                <DocumentImage
                  user={currentUser}
                  style={{
                    width: height * 0.72,
                    aspectRatio: 1.58,
                  }}
                />
              </View> 
            </View>

            {/* QR */}
            <View style={s.page}>
              <View style={s.qrRotated}>
                <Image
                  source={require('./assets/qr-hq.png')}
                  style={s.qrImage}
                  resizeMode="contain"
                />

                <View style={s.timerRow}>
                  <View style={s.timerPill}>
                    <Text style={s.timerNum}>
                      {Math.floor(timer / 60)}:
                      {String(timer % 60).padStart(2, '0')}
                    </Text>
                  </View>

                  <Text style={s.timerLabel}>
                    يتم تحديث رمز الاستجابة السريع كل 30 ثانية
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },

  // Login
  loginTop: {
    paddingHorizontal: 20,
    paddingTop: 8,
    alignItems: 'flex-start',
  },

  loginBody: {
    flex: 1,
    paddingHorizontal: 28,
    alignItems: 'center',
    paddingTop: 10,
  },

  logo: {
    width: 88,
    height: 88,
    marginBottom: 18,
  },

  loginTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 28,
  },

  field: {
    width: '100%',
    marginBottom: 16,
  },

  fieldLabel: {
    color: COLORS.textSec,
    fontSize: 13,
    textAlign: 'right',
    marginBottom: 6,
  },

  input: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#fff',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#333',
  },

  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginBottom: 22,
    gap: 8,
  },

  rememberTxt: {
    color: COLORS.textSec,
    fontSize: 13,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.greenLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkboxOn: {
    backgroundColor: COLORS.green,
  },

  loginBtn: {
    backgroundColor: COLORS.green,
    width: '100%',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  loginBtnTxt: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

  loginError: {
    color: '#FF7777',
    fontSize: 12,
    marginTop: 10,
    textAlign: 'center',
  },

  forgot: {
    color: COLORS.greenLight,
    fontSize: 14,
  },

  // Error Screen
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  errorTitle: {
    color: '#fff',
    fontSize: 19,
    fontWeight: '700',
    marginTop: 18,
    textAlign: 'center',
  },

  errorBackBtn: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 35,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 25,
  },

  errorBackText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },

  // Header
  headerContainer: {
    backgroundColor: COLORS.headerGreen,
    zIndex: 1,
  },

 header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 4,
    paddingRight: 2,
    paddingTop: 10,
    paddingBottom: 46, // دي المساحة الخضراء اللي هتظهر ورا الكارت
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  hBtn: {
    padding: 8,
  },

  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    paddingRight: 2,
  },

  headerLogos: {
    width: 120,
    height: 44,
  },

 profile: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    marginHorizontal: 14,
    marginTop: -32, // يطلع على نص المساحة الخضراء من غير ما يلمس الأيقونات
    marginBottom: 10,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    zIndex: 10,
    elevation: 10,
  },

  pName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 3,
  },

  pId: {
    color: COLORS.textSec,
    fontSize: 12,
    textAlign: 'right',
  },

  pPhoto: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },

  // Survey
  survey: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardSurvey,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    gap: 10,
  },

  surveyIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  surveyTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 2,
  },

  surveyDesc: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    textAlign: 'right',
    marginBottom: 4,
    lineHeight: 16,
  },

  surveyLink: {
    color: COLORS.greenLight,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
  },

  secTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'right',
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 10,
  },

  idWrap: {
    marginHorizontal: 14,
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },

  documentImage: {
    width: '100%',
    aspectRatio: 1.58,
    borderRadius: 12,
  },

  // ID Card
  cardBox: {
    width: '100%',
    aspectRatio: 1.58,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#EDE6D9',
    position: 'relative',
  },

  cardBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },

  cardPhoto: {
    position: 'absolute',
    left: '4.5%',
    top: '26%',
    width: '21%',
    height: '42%',
    borderRadius: 3,
  },

  cardData: {
    position: 'absolute',
    right: '4%',
    top: '25%',
    width: '50%',
  },

  cdName: {
    color: '#1a1a1a',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
  },

  cdNameEn: {
    color: '#444',
    fontSize: 8,
    textAlign: 'right',
    marginBottom: 4,
  },

  cdVal: {
    color: '#1a1a1a',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 1,
  },

  // Quick Services
  quick: {
    backgroundColor: COLORS.green,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingTop: 18,
    paddingBottom: 30,
    flexGrow: 1,
  },

  quickTitle: {
    color: '#fff',
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'right',
    marginBottom: 14,
  },

  svcFull: {
    backgroundColor: '#1C1C1E',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },

  svcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  svcTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 3,
  },

  svcDesc: {
    color: COLORS.textSec,
    fontSize: 11,
    textAlign: 'right',
    lineHeight: 16,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  svcHalf: {
    backgroundColor: '#1C1C1E',
    borderRadius: 14,
    width: (width - 40) / 2,
    paddingVertical: 18,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },

  svcHalfTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },

  // Floating Button
  fab: {
    position: 'absolute',
    bottom: 105,
    left: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.greenLight,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },

  // Bottom Tabs
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#3E4543',
    borderTopWidth: 0,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 34 : 54,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabTxt: {
    color: '#A0A5A3',
    fontSize: 11,
    marginTop: 4,
  },

  // Modal
  modalBg: {
    flex: 1,
    backgroundColor: COLORS.modalGray,
  },

  closeBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 54 : 36,
    left: 16,
    zIndex: 30,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  page: {
    width: width,
    height: height,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.modalGray,
  },

  rotated: {
    transform: [{ rotate: '90deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },

// QR
  qrRotated: {
    transform: [{ rotate: '90deg' }],
    alignItems: 'center',
    justifyContent: 'center',
    width: height * 0.62, // يصغّر طول الكارت الرمادي سنة
    height: width * 0.84,
    backgroundColor: '#2E3336',
    borderRadius: 20,
    paddingVertical: 14,
    marginBottom: 70, // يرفع الكارت باللي جواه لفوق بعيد عن أزرار الهاتف
  },
  qrImage: {
    width: width * 0.68,
    height: width * 0.68,
    borderRadius: 14,
  },

  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 10,
  },
  timerPill: {
    backgroundColor: '#555555',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },

  timerNum: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  timerLabel: {
    color: '#CCCCCC',
    fontSize: 13,
  },
});