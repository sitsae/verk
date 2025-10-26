import {
  Button,
  Text,
  Textarea,
  CloseButton,
  Drawer,
  Portal,
  Icon,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { WiStars } from "react-icons/wi";
interface ChatResponse {
  success: boolean;
  message: string;
  reply?: string;
  urlUsed?: string;
}

export default function Chat() {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [prompts, setPrompts] = useState<
    {
      text: string;
      timestamp: number;
    }[]
  >([]);
  const [responses, setResponses] = useState<
    { text: ChatResponse; timestamp: number }[]
  >([]);
  const [chatHistory, setChatHistory] = useState<
    { text: string; timestamp: number }[]
  >([]);
  const [loading, setLoading] = useState(false);
  // removed unused 'generating' state

  const serverUrl = import.meta.env.VITE_SERVER_URL;
  // Combine prompts and responses into chat history whenever they change
  useEffect(() => {
    if (prompts && responses) {
      console.log("Prompts:", prompts);
      console.log("Responses:", responses);
      const combined = prompts
        .concat(
          responses.map((res) => ({
            text: res.text.reply || "",
            timestamp: res.timestamp,
          }))
        )
        .sort((a, b) => a.timestamp - b.timestamp);
      console.log("Updated chat history:", combined);
      setChatHistory(combined);
    }
  }, [prompts, responses]);

  // removed unused fetchMockResponse

  const fetchChatResponse = async (
    chatPrompt: string
  ): Promise<ChatResponse> => {
    setLoading(true);
    try {
      const response = await fetch(`${serverUrl}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: chatPrompt }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data: ChatResponse = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Error from server");
      }
      return data;
    } catch (error) {
      console.error("Error fetching chat response:", error);
      return {
        success: false,
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
        reply: "Sorry, something went wrong.",
        urlUsed: "",
      };
    } finally {
      setLoading(false);
    }
  };
  return (
    <Drawer.Root
      placement={{ mdDown: "bottom", md: "end" }}
      size={{ base: "full", md: "md" }}
    >
      <Drawer.Trigger asChild>
        <Button
          variant="outline"
          size="sm"
          position="fixed"
          bottom="20px"
          right="20px"
          className="yellow"
        >
          <Icon size={"lg"}>
            <WiStars />
          </Icon>{" "}
          <Text>Spør chat</Text>
        </Button>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner padding={{ base: 4, md: 0 }}>
          <Drawer.Content
            borderRadius={{ base: "md", md: "0" }}
            padding={4}
            height={{ base: "100%", md: "100%" }}
          >
            <Drawer.Header>
              <Drawer.Title>Spør meg om noe angående Sæther Verk</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body>
              <Text>
                {chatHistory.map((resp, index) => (
                  <div key={index}>
                    <p color="red">{resp.text}</p>
                  </div>
                ))}
              </Text>
            </Drawer.Body>
            <Drawer.Footer>
              <Textarea
                value={prompt ? prompt : ""}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Skriv ditt spørsmål her..."
              />
              {/* <Button
                onClick={() => fetchChatResponse(prompt)}
                className="pink"
              > */}
              <Button
                onClick={async () => {
                  try {
                    setPrompts((prev) => [
                      ...(prev || []),
                      { text: prompt || "", timestamp: Date.now() },
                    ]);

                    if (!prompt) return;
                    const responseData = await fetchChatResponse(prompt);
                    setPrompt("");

                    console.log("Received response:", responseData);
                    setResponses((prev) => [
                      ...prev,
                      { text: responseData, timestamp: Date.now() },
                    ]);
                  } catch (error) {
                    console.error("Error during chat generation:", error);
                  } finally {
                    console.log("Generation process completed.");
                    console.log("Chat history updated:", chatHistory);
                  }
                }}
                className="pink"
              >
                {loading ? "Sender..." : "Send"}
              </Button>
            </Drawer.Footer>
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
