import TelegramBot from 'node-telegram-bot-api'
import express from 'express'
import cors from 'cors'
const token = '8695525635:AAFAyuroxCZ-5IKL0up39tnNaLTAxOH3V2Q'
const webAppUrl = 'https://react-webforbot.villlishely.workers.dev/'
// Create a bot that uses 'polling' to fetch new updates
const bot = new TelegramBot(token, { polling: true })

const app = express()

app.use(express.json())
app.use(cors())

// Listen for any kind of message. There are different kinds of messages.
bot.on('message', async msg => {
	const chatId = msg.chat.id
	const text = msg.text

	if (text === '/start') {
		await bot.sendMessage(chatId, 'Ниже появится кнопочка, заполни форму', {
			reply_markup: {
				keyboard: [
					[
						{
							text: 'Заполнить форму',
							web_app: { url: webAppUrl + '#/form' },
						},
					],
				],
				resize_keyboard: true,
			},
		})
	} else {
		await bot.sendMessage(chatId, 'Аниме магазин только для тебя, ня!', {
			reply_markup: {
				keyboard: [
					[{ text: 'Аниме магазин клик', web_app: { url: webAppUrl } }],
				],
				resize_keyboard: true,
			},
		})
	}
	if (msg?.web_app_data?.data) {
		try {
			const data = JSON.parse(msg?.web_app_data?.data)
			console.log('работает?')
			await bot.sendMessage(chatId, 'Спасибо за обратную связь ' + data.name)
			if (data.address) {
				setTimeout(() => {
					bot.sendMessage(chatId, 'Ваш адрес, верно? :' + data.address)
				}, 3000)
			}
		} catch (error) {}
	}
})

app.post('/web-data', async (req, res) => {
	const { queryId, products, totalPrice, formData } = req.body
	try {
		await bot.answerWebAppQuery(queryId, {
			type: 'article',
			id: queryId,
			title: 'Успешная покупка',
			input_message_content: {
				message_text: ` Поздравляю ${formData.name} с покупкой аниме ерундовины на сумму ${totalPrice} по адресу ${formData.address}`,
			},
		})
		return res.status(200).json({})
	} catch (e) {
		await bot.answerWebAppQuery(queryId, {
			type: 'article',
			id: queryId,
			title: 'Не удалось купить, какая то ошибочка',
			input_message_content: {
				message_text: 'Не удалось купить, какая то ошибочка',
			},
		})
		return res.status(500).json({})
	}
})

const PORT = 8000
app.listen(PORT, () => console.log(`Сервер запущен на PORT:${PORT}`))
