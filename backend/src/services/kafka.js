// backend/src/services/kafka.js
const { Kafka } = require('kafkajs');
const dotenv = require('dotenv');
dotenv.config();
const kafka = new Kafka({ clientId: 'upi-app', brokers: (process.env.KAFKA_BROKERS||'kafka:9092').split(',') });
const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: 'upi-worker-group' });

const producerSend = async (topic, message) => {
  await producer.connect();
  await producer.send({ topic, messages: [{ value: JSON.stringify(message) }] });
};

const connectConsumer = async (topic, eachMessage) => {
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning: false });
  await consumer.run({ eachMessage });
};

module.exports = { producerSend, connectConsumer };
