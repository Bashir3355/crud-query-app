import React, { useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const client = new QueryClient();
const API = "https://jsonplaceholder.typicode.com/posts";

function AppContent() {
  const qc = useQueryClient();

  // State stores what the user types in the inputs.
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  // 1. GET: useQuery fetches posts from the API.
  // When userId changes, the query runs again and filters posts.
  const { data = [], isLoading } = useQuery({
    queryKey: ["posts", userId],
    queryFn: async () => {
      const url = userId ? `${API}?userId=${userId}` : API;
      const res = await fetch(url);
      return res.json();
    },
  });

  // 2. POST: creates a new post using the title and body inputs.
  // useMutation is used because this changes server data.
  const createPost = useMutation({
    mutationFn: async () =>
      fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, userId: 1 }),
      }),
    onSuccess: () => {
      Alert.alert("Success", "Post created");
      qc.invalidateQueries(["posts"]);
    },
  });

  // 3. PUT: fully replaces a post.
  // It sends a complete updated object: title, body, and userId.
  const updatePost = useMutation({
    mutationFn: async (id) =>
      fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, title, body, userId: 1 }),
      }),
    onSuccess: () => {
      Alert.alert("Success", "Post updated with PUT");
      qc.invalidateQueries(["posts"]);
    },
  });

  // 4. PATCH: partially updates a post.
  // Here it only sends the title, not the whole post.
  const patchPost = useMutation({
    mutationFn: async (id) =>
      fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      }),
    onSuccess: () => {
      Alert.alert("Success", "Title updated with PATCH");
      qc.invalidateQueries(["posts"]);
    },
  });

  // 5. DELETE: removes a post from the server.
  // JSONPlaceholder fakes the delete but returns success.
  const deletePost = useMutation({
    mutationFn: async (id) =>
      fetch(`${API}/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      Alert.alert("Deleted", "Post deleted");
      qc.invalidateQueries(["posts"]);
    },
  });

  // Simple form validation before creating a post.
  function handleCreate() {
    if (!title || !body) {
      Alert.alert("Error", "Please enter both title and body");
      return;
    }

    createPost.mutate();
    setTitle("");
    setBody("");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Blog Posts CRUD App</Text>

      {/* 6. FILTER: user types a User ID to fetch only that user's posts. */}
      <TextInput
        style={styles.input}
        placeholder="Filter by User ID, example: 1"
        value={userId}
        onChangeText={setUserId}
        keyboardType="numeric"
      />

      {/* These inputs are used for POST, PUT, and PATCH. */}
      <TextInput
        style={styles.input}
        placeholder="Enter post title"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Enter post body"
        value={body}
        onChangeText={setBody}
        multiline
      />

      <View style={styles.mainButton}>
        <Button title="Create Post" onPress={handleCreate} />
      </View>

      {isLoading && <Text style={styles.loading}>Loading posts...</Text>}

      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.postTitle}>{item.title}</Text>
            <Text style={styles.postBody}>{item.body}</Text>
            <Text style={styles.userText}>User ID: {item.userId}</Text>

            <View style={styles.buttonBox}>
              <Button
                title="PUT Update"
                onPress={() => updatePost.mutate(item.id)}
              />
              <Button
                title="PATCH Title"
                onPress={() => patchPost.mutate(item.id)}
              />
              <Button
                title="DELETE"
                color="red"
                onPress={() => deletePost.mutate(item.id)}
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={client}>
      <AppContent />
    </QueryClientProvider>
  );
}

// Expo StyleSheet gives the app mobile-friendly styling.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 55,
    backgroundColor: "#f2f4f8",
  },

  heading: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },

  input: {
    backgroundColor: "white",
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },

  textArea: {
    height: 80,
    textAlignVertical: "top",
  },

  mainButton: {
    marginBottom: 10,
  },

  loading: {
    textAlign: "center",
    marginVertical: 10,
  },

  card: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
  },

  postTitle: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 6,
  },

  postBody: {
    fontSize: 14,
    marginBottom: 8,
  },

  userText: {
    fontSize: 12,
    color: "gray",
    marginBottom: 8,
  },

  buttonBox: {
    gap: 8,
  },
});
