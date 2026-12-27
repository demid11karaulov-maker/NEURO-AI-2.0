import React, { useState } from "react";
import { SafeAreaView, View, Text, TextInput, Pressable, FlatList, ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "";

export default function App() {
  const [messages, setMessages] = useState([{ id: "welcome", role: "assistant", content: "Привет! Я NEURO AI 2.0. Чем могу помочь?" }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    const next = [...messages, { id: String(Date.now()), role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      if (!API_URL) throw new Error("Сервер ещё не подключён. Нужен адрес опубликованного backend.");
      const response = await fetch(`${API_URL.replace(/\/$/, "")}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка сервера");
      setMessages(current => [...current, { id: String(Date.now() + 1), role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages(current => [...current, { id: String(Date.now() + 2), role: "assistant", content: `Не удалось получить ответ: ${e.message}` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="light" />
      <View style={s.header}>
        <View><Text style={s.brand}>NEURO AI <Text style={s.version}>2.0</Text></Text><Text style={s.sub}>Твой ИИ-помощник</Text></View>
        <View style={s.premium}><Text style={s.premiumText}>PREMIUM</Text></View>
      </View>
      <FlatList
        style={s.list}
        contentContainerStyle={s.messages}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={[s.bubble, item.role === "user" ? s.userBubble : s.aiBubble]}>
            <Text style={s.role}>{item.role === "user" ? "ВЫ" : "NEURO AI"}</Text>
            <Text style={s.message}>{item.content}</Text>
          </View>
        )}
      />
      {busy && <View style={s.loading}><ActivityIndicator color="#9b8cff" /><Text style={s.loadingText}>NEURO AI думает…</Text></View>}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={s.composer}>
          <TextInput value={input} onChangeText={setInput} placeholder="Напиши сообщение…" placeholderTextColor="#77758a" style={s.input} multiline />
          <Pressable onPress={send} style={s.send}><Text style={s.sendText}>↑</Text></Pressable>
        </View>
        <Text style={s.disclaimer}>Проверь важную информацию. API может тарифицироваться отдельно.</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#10101a" },
  header: { padding: 20, borderBottomWidth: 1, borderBottomColor: "#29283b", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { color: "#fff", fontSize: 23, fontWeight: "800", letterSpacing: 1 },
  version: { color: "#a99cff" },
  sub: { color: "#9693aa", marginTop: 4 },
  premium: { borderWidth: 1, borderColor: "#8976e8", borderRadius: 18, paddingVertical: 7, paddingHorizontal: 11 },
  premiumText: { color: "#c0b4ff", fontSize: 10, fontWeight: "800" },
  list: { flex: 1 },
  messages: { padding: 16, gap: 12 },
  bubble: { padding: 14, borderRadius: 17, maxWidth: "90%" },
  aiBubble: { backgroundColor: "#1e1d2d", alignSelf: "flex-start", borderBottomLeftRadius: 5 },
  userBubble: { backgroundColor: "#5141a6", alignSelf: "flex-end", borderBottomRightRadius: 5 },
  role: { color: "#bdb3ff", fontSize: 10, fontWeight: "800", marginBottom: 7 },
  message: { color: "#f5f3ff", fontSize: 15, lineHeight: 22 },
  loading: { flexDirection: "row", gap: 10, alignItems: "center", paddingHorizontal: 20, paddingBottom: 10 },
  loadingText: { color: "#aaa6bd" },
  composer: { margin: 12, padding: 7, borderRadius: 22, borderWidth: 1, borderColor: "#39364f", backgroundColor: "#1b1a28", flexDirection: "row", alignItems: "center" },
  input: { flex: 1, color: "#fff", paddingHorizontal: 12, paddingVertical: 8, maxHeight: 110 },
  send: { width: 42, height: 42, borderRadius: 15, backgroundColor: "#7864dd", alignItems: "center", justifyContent: "center" },
  sendText: { color: "#fff", fontSize: 25, fontWeight: "700", marginTop: -3 },
  disclaimer: { color: "#6f6c80", textAlign: "center", fontSize: 10, marginBottom: 8 }
});
