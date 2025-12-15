import React, { useState, useEffect } from 'react';
import { Text, View } from 'react-native';

interface TypingTextProps {
  text: string[];
  typingSpeed?: number;
  pauseDuration?: number;
  showCursor?: boolean;
  className?: string;
  cursorClassName?: string;
}

export default function TypingText({
  text,
  typingSpeed = 100,
  pauseDuration = 2000,
  showCursor = true,
  className = '',
  cursorClassName = '',
}: TypingTextProps) {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [showCursorBlink, setShowCursorBlink] = useState(true);

  useEffect(() => {
    const currentWord = text[currentTextIndex];
    let charIndex = 0;
    let typingInterval: NodeJS.Timeout | null = null;
    let deleteTimeout: NodeJS.Timeout | null = null;
    let deleteInterval: NodeJS.Timeout | null = null;

    // Typing effect
    typingInterval = setInterval(() => {
      if (charIndex < currentWord.length) {
        setDisplayedText(currentWord.substring(0, charIndex + 1));
        charIndex++;
      } else {
        setIsTyping(false);
        if (typingInterval) {
          clearInterval(typingInterval);
          typingInterval = null;
        }

        // Pause before deleting
        deleteTimeout = setTimeout(() => {
          setIsTyping(true);
          deleteInterval = setInterval(() => {
            if (charIndex > 0) {
              charIndex--;
              setDisplayedText(currentWord.substring(0, charIndex));
            } else {
              if (deleteInterval) {
                clearInterval(deleteInterval);
                deleteInterval = null;
              }
              // Move to next word
              setCurrentTextIndex((prev) => (prev + 1) % text.length);
            }
          }, typingSpeed / 3); // Slower delete for smoother effect
        }, pauseDuration);
      }
    }, typingSpeed);

    return () => {
      if (typingInterval) clearInterval(typingInterval);
      if (deleteTimeout) clearTimeout(deleteTimeout);
      if (deleteInterval) clearInterval(deleteInterval);
    };
  }, [currentTextIndex, text, typingSpeed, pauseDuration]);

  // Cursor blink effect
  useEffect(() => {
    if (!showCursor) return;

    const cursorInterval = setInterval(() => {
      setShowCursorBlink((prev) => !prev);
    }, 530);

    return () => clearInterval(cursorInterval);
  }, [showCursor]);

  return (
    <View className="flex-row items-center justify-center">
      <Text className={className}>
        {displayedText}
      </Text>
      {showCursor && showCursorBlink && (
        <Text className={cursorClassName || className}>|</Text>
      )}
    </View>
  );
}

