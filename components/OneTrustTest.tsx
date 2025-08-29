import {
  StyleSheet,
  Text,
  View,
  TVFocusGuideView,
  useTVEventHandler,
  Pressable,
  TouchableHighlight,
  TouchableOpacity,
  FocusEvent,
  BlurEvent,
  PressableProps,
  FlatList,
  ScrollView,
} from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { scale } from 'react-native-size-matters';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';
import OTPublishersNativeSDK from 'react-native-onetrust-cmp';

export enum EventKeys {
  GENERIC_OR_EVENT = 'OTConsentUpdated',
}

export function OneTrustTest() {
  const [remoteEventLog, setRemoteEventLog] = useState<string[]>([]);
  const [pressableEventLog, setPressableEventLog] = useState<string[]>([]);
  const hasSetupOneTrust = useRef<boolean>(false);

  const styles = useDemoStyles();

  const onConsentValueChange = useCallback(async (evt?: string): Promise<void> => {
      console.log({evt})
  }, []);

  const attachListeners = useCallback(() => {
    OTPublishersNativeSDK?.setBroadcastAllowedValues(['OTConsentUpdated']);
    // OTPublishersNativeSDK?.listenForConsentChanges('NBAmt', () => console.log('consent value changed'));
    // Listen for any changes in the consents so we can hold the app setup process until the user accepts
    OTPublishersNativeSDK?.listenForConsentChanges('OTConsentUpdated', () => console.log('consent changed'));
  }, []);

  const loadConsentManager = useCallback( async () => {
 try {
      
      await OTPublishersNativeSDK.startSDK('cdn.cookielaw.org', '019855d7-4c54-79d9-a53c-52fb899ed098-test', 'en', { sdkVersion: '202507.1.1' }, false)
        .then(response => {
          const responseObject = response as { status: string; responseString: object };
          console.info(`Download status is ${responseObject.status}.`);
          // get full JSON object from responseObject.responseString
        })
        .catch(error => {
          console.error(`OneTrust download failed with error ${error}`);
        });
        hasSetupOneTrust.current = true;
        attachListeners();
    } catch (e) {
      // eslint-disable-next-line no-console
      console.log('ERROR >>> ', e);
    }
  }, []);

  useEffect(() => { 
    if (!hasSetupOneTrust.current) {
      loadConsentManager();
    }
  }, []);

  const openOneTrust = useCallback(() => {
    OTPublishersNativeSDK.showPreferenceCenterUI({});
  }, []);

  return (
    <TVFocusGuideView>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.logContainer}>
          <ScrollView horizontal>
            <View>
              <ThemedText type="defaultSemiBold">
                Remote control events
              </ThemedText>
              <FlatList
                contentContainerStyle={styles.logText}
                data={remoteEventLog}
                renderItem={({ item }) => (
                  <ThemedText style={styles.logText}>{item}</ThemedText>
                )}
              />
            </View>
          </ScrollView>
          <ScrollView horizontal>
            <View>
              <ThemedText type="defaultSemiBold">
                Native focus/blur/press events
              </ThemedText>
              <FlatList
                contentContainerStyle={styles.logText}
                data={pressableEventLog}
                renderItem={({ item }) => (
                  <ThemedText style={styles.logText}>{item}</ThemedText>
                )}
              />
            </View>
          </ScrollView>
        </ThemedView>
        <ThemedView
          style={styles.buttonsContainer}
        >
          <ThemedText>View receives bubbled focus/blur events</ThemedText>
          <PressableButton
            title="Open OneTrust Panel"
            onPress={openOneTrust}
            disableFocusAndBlurEventBubbling
          />
        </ThemedView>
      </ThemedView>
    </TVFocusGuideView>
  );
}

type ButtonEvent = (FocusEvent | BlurEvent) & { title?: string };

type ButtonProps = {
  title: string;
  disableFocusAndBlurEventBubbling?: boolean;
};

const handleFocusOrBlur = (
  event: ButtonEvent,
  props: ButtonProps,
  type: string,
) => {
  event.title = props.title; // Attach info to the event before it bubbles up
  if (props.disableFocusAndBlurEventBubbling) {
    event.stopPropagation();
  }
};

const PressableButton = (props: PressableProps & ButtonProps) => {
  const styles = useDemoStyles();

  return (
    <Pressable
      onFocus={(event) => handleFocusOrBlur(event, props, 'focus')}
      onBlur={(event) => handleFocusOrBlur(event, props, 'blur')}
      style={({ pressed, focused }) =>
        pressed || focused ? styles.pressableFocused : styles.pressable
      }
      {...props}
    >
      {({ focused, pressed }) => {
        return (
          <ThemedText style={styles.pressableText}>
            {pressed
              ? `${props.title} pressed`
              : focused
              ? `${props.title} focused`
              : props.title}
          </ThemedText>
        );
      }}
    </Pressable>
  );
};

const useDemoStyles = function () {
  const highlightColor = useThemeColor({}, 'link');
  const backgroundColor = useThemeColor({}, 'background');
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const buttonContainerBackgroundColor = useThemeColor(
    {},
    'containerBackground',
  );
  return StyleSheet.create({
    container: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
    },
    buttonsContainer: {
      flex: 3,
      justifyContent: 'flex-start',
      alignItems: 'center',
      backgroundColor: buttonContainerBackgroundColor,
      padding: scale(20),
    },
    logContainer: {
      flex: 3,
      flexDirection: 'row',
      padding: scale(5),
      margin: scale(5),
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
    },
    logText: {
      maxHeight: scale(150),
      width: scale(100),
      fontSize: scale(5),
      lineHeight: scale(7),
      alignItems: 'flex-end',
      justifyContent: 'flex-end',
    },
    pressable: {
      borderColor: highlightColor,
      backgroundColor: textColor,
      borderWidth: 1,
      borderRadius: scale(5),
      margin: scale(5),
    },
    pressableFocused: {
      borderColor: highlightColor,
      backgroundColor: tintColor,
      borderWidth: 1,
      borderRadius: scale(5),
      margin: scale(5),
    },
    pressableText: {
      color: backgroundColor,
      fontSize: scale(8),
      margin: scale(2),
    },
  });
};
