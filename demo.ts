import { loadModule, loadTranslations } from "./contexts/actions";
import { getDBService } from "./lib/services/db";

const dbService = await getDBService();

// const restult = await dbService.getUserByEmail("tmosco_tayo@gmail.com", true);
// console.log("restult", restult);


// const result = await dbService.getUserById("zzhpka7kzjmye7i")
// console.log(result)
// const result = await dbService.requestOtp("tmosco_tayo@gmail.com");
// console.log(result);

// const data = {
//     "email": "test@example.com",
//     // "emailVisibility": true,
//     // "name": "test",
//     "role": "user",
//     // "admin": "",
//     // "invite_code": "test",
//     // "approved": true,
//     // "type": "beginner",
//     "password": "12345678",
//     "passwordConfirm": "12345678"
// };

// const record = await dbService.pb.collection('users').create(data);
// console.log("record",record)

// const result = await loadTranslations();
// console.log("result", result);


// const result = await  dbService.getUserById("zzhpka7kzjmye7i");
// console.log("result", result);



// const result = await dbService.getInvestmentBeneficiaries("zzhpka7kzjmye7i");
// console.log("result", result);


// const result = await dbService.getInvestments("zzhpka7kzjmye7i")
// console.log("result", result);


// const result = await dbService.getMergedInvestments("zzhpka7kzjmye7i");
// console.log("result", result);



// const users = [
//   { id: 1, name: "Tayo" },
//   { id: 2, name: "Sarah" },
// ];

// for (const d of users) {
//   console.log(d.name);
// }


// const obj1 = { a: 1, b: 2 };
// const obj2 = { b: 3, c: 4 };

// const merged = Object.assign({}, obj1, obj2);
// console.log(merged);
// // { a: 1, b: 3, c: 4 }  (obj2 overwrites b)




// const grouped = {};
// for(const s of students){
// const key = s.class;
// console.log("key",key);
// console.log("grouped", grouped);
// if(!grouped[key]) grouped[key] = [];

// grouped[key].push(s.name)
// }

// // console.log("grouped", grouped)

// const grouped = {}





const result = await dbService.getUserById("zzhpka7kzjmye7i");
console.log("result", result);