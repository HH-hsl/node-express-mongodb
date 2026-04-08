module.exports = function (success, error) {
    if (typeof error !== 'function') {
        error = () => {
            console.log('数据库连接失败')
        }
    }
    // 2.导入
    const mongoose = require('mongoose')
    const { DBHOST, DBPORT, DBNAME } = require('../config/config')

    mongoose.set('strictQuery', true); // 设置严格模式

    // 3.连接数据库
    mongoose.connect(`mongodb://${DBHOST}:${DBPORT}/${DBNAME}`)

    mongoose.connection.once('open', () => {
        success()
    })

    // 连接失败的回调
    mongoose.connection.on('error', () => {
        error();

    })
    // 关闭连接的回调
    mongoose.connection.on('close', () => {
        console.log('关闭数据库');
    })

}