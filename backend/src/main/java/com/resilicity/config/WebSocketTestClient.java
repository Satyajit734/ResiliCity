
package com.resilicity.config;

import java.lang.reflect.Type;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import org.springframework.messaging.converter.StringMessageConverter;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;

public class WebSocketTestClient {

    public static void main(String[] args) throws Exception {

        WebSocketStompClient client =
                new WebSocketStompClient(
                        new StandardWebSocketClient());

        client.setMessageConverter(
                new StringMessageConverter());

        CountDownLatch latch = new CountDownLatch(1);

        try {
            client.connectAsync(
                    "ws://localhost:8080/ws",
                    new StompSessionHandlerAdapter() {

                        @Override
                        public void afterConnected(
                                StompSession session,
                                StompHeaders headers) {

                            System.out.println("STOMP CONNECTED!");

                            session.subscribe(
                                    "/topic/incidents",
                                    new StompFrameHandler() {

                                        @Override
                                        public Type getPayloadType(
                                                StompHeaders headers) {
                                            return String.class;
                                        }

                                        @Override
                                        public void handleFrame(
                                                StompHeaders headers,
                                                Object payload) {

                                            System.out.println(
                                                    "New incident notification: "
                                                            + payload);

                                            latch.countDown();
                                        }
                                    });

                            System.out.println(
                                    "SUBSCRIBED to /topic/incidents");
                            System.out.println(
                                    "Listening for incidents...");
                        }
                    }).get(10, TimeUnit.SECONDS);

            if (!latch.await(60, TimeUnit.SECONDS)) {
                System.out.println(
                        "No incident notification received within 60 seconds.");
            }

        } finally {
            client.stop();
        }
    }
}
