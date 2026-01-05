import { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  Alert,
} from "react-native";

import TodoCard from "../components/TodoCard";
import { Todo } from "../types/todo";
import { useAddTodo, useTodos } from "../hooks/useTodos";

type FilterType = "all" | "active" | "completed";

export default function CalendarScreen() {
  const [filter, setFilter] = useState<FilterType>("all");

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // ✅ React Query
  const { data: todos = [], isLoading, isError } = useTodos();
  const addTodoMutation = useAddTodo();

  const handleAddTodo = async () => {
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (!trimmedTitle || !trimmedDesc) {
      Alert.alert("Validation", "Please enter title and description.");
      return;
    }

    try {
      await addTodoMutation.mutateAsync({
        title: trimmedTitle,
        description: trimmedDesc,
        completed: false,
      });

      setTitle("");
      setDescription("");
      setIsModalVisible(false);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to add todo. Check json-server is running.");
    }
  };

  // counts
  const totalCount = todos.length;
  const activeCount = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos]
  );
  const completedCount = useMemo(
    () => todos.filter((t) => t.completed).length,
    [todos]
  );

  // filtered list
  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Calendar (Todo)</Text>

      <Pressable
        style={styles.addButton}
        onPress={() => setIsModalVisible(true)}
      >
        <Text style={styles.addButtonText}>+ Add Todo</Text>
      </Pressable>

      {/* ✅ Step 4: Filter Buttons */}
      <View style={styles.filterRow}>
        <Pressable
          style={[styles.filterBtn, filter === "all" && styles.filterActive]}
          onPress={() => setFilter("all")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "all" && styles.filterTextActive,
            ]}
          >
            All ({totalCount})
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.filterBtn,
            filter === "active" && styles.filterActive,
          ]}
          onPress={() => setFilter("active")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "active" && styles.filterTextActive,
            ]}
          >
            Active ({activeCount})
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.filterBtn,
            filter === "completed" && styles.filterActive,
          ]}
          onPress={() => setFilter("completed")}
        >
          <Text
            style={[
              styles.filterText,
              filter === "completed" && styles.filterTextActive,
            ]}
          >
            Completed ({completedCount})
          </Text>
        </Pressable>
      </View>

      {/* ✅ loading / error states */}
      {isLoading && <Text style={styles.infoText}>Loading...</Text>}
      {isError && (
        <Text style={styles.infoText}>Failed to load todos.</Text>
      )}

      {/* Add Todo Modal */}
      <Modal visible={isModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add New Todo</Text>

            <TextInput
              placeholder="Title"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
            />

            <TextInput
              placeholder="Description"
              value={description}
              onChangeText={setDescription}
              style={[styles.input, { height: 100 }]}
              multiline
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.actionBtn, styles.cancelBtn]}
                onPress={() => setIsModalVisible(false)}
              >
                <Text>Cancel</Text>
              </Pressable>

              <Pressable
                style={[styles.actionBtn, styles.submitBtn]}
                onPress={handleAddTodo}
                disabled={addTodoMutation.isPending}
              >
                <Text style={{ color: "white", fontWeight: "700" }}>
                  {addTodoMutation.isPending ? "Adding..." : "Add Todo"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <FlatList
        data={filteredTodos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <TodoCard todo={item} />}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f2f2f2",
  },
  header: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },

  addButton: {
    backgroundColor: "#1976d2",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  addButtonText: {
    color: "white",
    fontWeight: "700",
  },

  infoText: {
    marginBottom: 12,
    color: "#333",
  },

  // filter styles
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#e0e0e0",
    alignItems: "center",
  },
  filterActive: {
    backgroundColor: "#1976d2",
  },
  filterText: {
    fontWeight: "600",
    color: "#111",
  },
  filterTextActive: {
    color: "white",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
  },
  modalBox: {
    backgroundColor: "white",
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: "white",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#eee",
  },
  submitBtn: {
    backgroundColor: "#1976d2",
  },
});