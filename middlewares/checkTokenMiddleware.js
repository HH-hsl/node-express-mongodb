const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
    // 1-获取token
    let token = req.get('token')
    // 2-判断是否有token
    if (!token) {
        return res.json({
            code: '2003',
            msg: 'token不能为空',
            data: null
        })
    }
    // 3-校验token
    jwt.verify(token, 'hslLearnNode', (err, data) => {
        // 4-判断token是否正确
        if (err) {
            return res.json({
                code: '2004',
                msg: 'token有误 ',
                data: null
            })
        }
        // 保存用户的信息到req中
        req.user = data
        // 5-token正确的响应
        next()
    })
}