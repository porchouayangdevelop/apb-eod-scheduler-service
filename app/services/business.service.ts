import {businessDatePool} from "../config/dbConfig";


export const businessDate = async () => {
	let connection = await businessDatePool.getConnection();
	try {
		const rows = await connection.execute(
			`select AC_DATE as last_date, date_format(NEXT_AC_DATE, '%Y-%m-%d') as current
       from core001.sctjprm;`
		);
		
		return rows[0].current;
	} catch (error) {
	} finally {
		if (connection) await connection.release();
	}
};

// }

// export default new business();
